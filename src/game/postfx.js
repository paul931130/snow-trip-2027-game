import * as T from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { Pass, FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

const vertexShader = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }'

/**
 * 把場景畫進多重取樣的畫布再複製出來。畫面先進後製時，canvas 自己的 antialias 不會作用，
 * 沒有這一步邊緣全是鋸齒。多重取樣的畫布解析後內容會失效，所以光暈要疊在複製後的那份上。
 */
class ScenePass extends Pass {
  constructor(scene, camera, samples) {
    super()
    this.scene = scene
    this.camera = camera
    this.needsSwap = false
    this.target = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, samples })
    this.quad = new FullScreenQuad(new T.ShaderMaterial({
      uniforms: { tDiffuse: { value: this.target.texture } },
      vertexShader,
      fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ gl_FragColor = texture2D(tDiffuse, vUv); }',
      depthTest: false, depthWrite: false, toneMapped: false
    }))
  }
  setSize(w, h) { this.target.setSize(w, h) }
  render(renderer, writeBuffer, readBuffer) {
    renderer.setRenderTarget(this.target)
    renderer.render(this.scene, this.camera)
    renderer.setRenderTarget(this.renderToScreen ? null : readBuffer)
    this.quad.render(renderer)
  }
  dispose() {
    this.target.dispose()
    this.quad.material.dispose()
    this.quad.dispose()
  }
}

/** 光暈＋調色。調色、色調映射和轉 sRGB 合成一個 pass，光暈用四分之一解析度，手機少畫很多像素。 */
export function createPostFx(renderer, scene, camera, { samples = 4 } = {}) {
  const composer = new EffectComposer(renderer, new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false }))
  const scenePass = new ScenePass(scene, camera, samples)
  const bloom = new UnrealBloomPass(new T.Vector2(256, 256), .28, .5, .9)
  const sizeBloom = bloom.setSize.bind(bloom)
  bloom.setSize = (w, h) => sizeBloom(Math.max(2, w / 2), Math.max(2, h / 2))

  const material = new T.ShaderMaterial({
    uniforms: { tDiffuse: { value: null } },
    vertexShader,
    fragmentShader: `
      uniform sampler2D tDiffuse;
      varying vec2 vUv;
      void main() {
        vec4 c = texture2D(tDiffuse, vUv);
        float luma = dot(c.rgb, vec3(0.299, 0.587, 0.114));
        // 冷藍冬日暗部 + 暖琥珀高光電影調色
        vec3 graded = mix(c.rgb * vec3(0.95, 0.98, 1.05), c.rgb * vec3(1.04, 1.01, 0.96), smoothstep(0.18, 0.78, luma));
        graded = mix(vec3(luma), graded, 1.08);
        float vig = 1.0 - smoothstep(0.56, 1.08, length(vUv - 0.5) * 1.38);
        gl_FragColor = vec4(graded * mix(0.84, 1.0, vig), c.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    depthTest: false, depthWrite: false
  })
  const quad = new FullScreenQuad(material)
  const grade = new Pass()
  // 最後一步直接畫到螢幕；不交換緩衝，場景每幀才會進同一塊
  grade.needsSwap = false
  grade.render = (r, _, readBuffer) => {
    material.uniforms.tDiffuse.value = readBuffer.texture
    r.setRenderTarget(null)
    quad.render(r)
  }
  grade.dispose = () => { material.dispose(); quad.dispose() }
  for (const pass of [scenePass, bloom, grade]) composer.addPass(pass)

  return {
    composer, scenePass, bloom,
    render: () => composer.render(),
    setSize(w, h, pixelRatio) {
      composer.setPixelRatio(pixelRatio)
      composer.setSize(w, h)
    },
    dispose() {
      for (const pass of composer.passes) pass.dispose()
      composer.dispose()
    }
  }
}
