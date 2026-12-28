"""步驟 2（Blender 的 Python，pip install bpy==5.3.1）：把場景放進 Cycles，烘牆地的光影貼圖和小物件的頂點光。

用法：python bake.py <工作資料夾> [render|env|bake] [取樣數]
render 只輸出 Cycles 預覽圖，用來看建模；env 輸出金屬倒影用的環景；bake 寫出 light_<區>.npz。
"""
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np

out, mode, samples = Path(sys.argv[1]), sys.argv[2], int(sys.argv[3])
data = np.load(out / 'scene.npz')
lamps = json.loads((out / 'lamps.json').read_text())
TILES = ['clay', 'floorL', 'floorS', 'panel', 'ribs', 'tactile', 'flat']
LIGHT = 1024
bl = lambda a: np.stack([a[..., 0], -a[..., 2], a[..., 1]], -1)   # y 朝上 → z 朝上

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
cy = sc.cycles
cy.device, cy.samples = 'CPU', samples
cy.max_bounces = cy.diffuse_bounces = 5
cy.use_light_tree = True
cy.sample_clamp_indirect = 4
sc.world = bpy.data.worlds.new('night')
sc.world.color = (.012, .016, .03)


def material(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    o = t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(build(t).outputs[0], o.inputs[0])
    return m


def picture(t, file, uv):
    n = t.nodes.new('ShaderNodeTexImage')
    n.image = bpy.data.images.load(str(out / file), check_existing=True)
    u = t.nodes.new('ShaderNodeUVMap')
    u.uv_map = uv
    t.links.new(u.outputs[0], n.inputs[0])
    return n


def node(t, kind, **inputs):
    n = t.nodes.new(kind)
    for key, v in inputs.items():
        s = n.inputs[key.replace('_', ' ')]
        if isinstance(v, bpy.types.NodeSocket):
            t.links.new(v, s)
        else:
            s.default_value = v
    return n


def attribute(t, name):
    n = t.nodes.new('ShaderNodeAttribute')
    n.attribute_name = name
    return n


def tiled(name):
    def build(t):
        tex = picture(t, f'{name}.png', 'tile')
        diffuse = node(t, 'ShaderNodeBsdfDiffuse', Color=tex.outputs[0])
        if mode == 'render' and name.startswith('floor'):
            shiny = node(t, 'ShaderNodeBsdfGlossy', Roughness=.12)
            return mix(t, .12, diffuse, shiny)
        return diffuse
    return build


def mix(t, f, a, b):
    m = t.nodes.new('ShaderNodeMixShader')
    if isinstance(f, bpy.types.NodeSocket):
        t.links.new(f, m.inputs[0])
    else:
        m.inputs[0].default_value = f
    t.links.new(a.outputs[0], m.inputs[1])
    t.links.new(b.outputs[0], m.inputs[2])
    return m


def solid(kind):
    """頂點色 tint、自發光 lit；atlas 再乘圖集。自發光的面仍會照亮周圍。"""
    def build(t):
        color = attribute(t, 'tint').outputs['Color']
        if kind == 'atlas':
            tex = picture(t, 'atlas.png', 'tile').outputs[0]
            m = node(t, 'ShaderNodeVectorMath', **{})
            m.operation = 'MULTIPLY'
            t.links.new(tex, m.inputs[0])
            t.links.new(color, m.inputs[1])
            color = m.outputs[0]
        lit = attribute(t, 'lit').outputs['Fac']
        base = node(t, 'ShaderNodeBsdfDiffuse', Color=color)
        if kind == 'metal' and mode == 'render':
            base = mix(t, .45, base, node(t, 'ShaderNodeBsdfGlossy', Color=color, Roughness=.28))
        glow = node(t, 'ShaderNodeEmission', Color=color, Strength=lit)
        gate = t.nodes.new('ShaderNodeMath')
        gate.operation = 'GREATER_THAN'
        gate.inputs[1].default_value = 0
        t.links.new(lit, gate.inputs[0])
        return mix(t, gate.outputs[0], base, glow)
    return build


def mesh(name, V, faces, mat, smooth=None):
    m = bpy.data.meshes.new(name)
    m.from_pydata(bl(V).tolist(), [], faces.tolist())
    m.materials.append(mat)
    if smooth is not None:
        m.normals_split_custom_set_from_vertices(bl(smooth).tolist())
    o = bpy.data.objects.new(name, m)
    sc.collection.objects.link(o)
    return o


def corner_uv(m, name, per_vertex):
    layer = m.uv_layers.new(name=name)
    idx = np.empty(len(m.loops), int)
    m.loops.foreach_get('vertex_index', idx)
    uv = per_vertex[idx].copy()
    uv[:, 1] = 1 - uv[:, 1] if name == 'light' or name == 'atlasflip' else uv[:, 1]
    layer.data.foreach_set('uv', uv.astype(np.float32).ravel())


surfs, props = {}, {}
for region in ('lobby', 'station'):
    P, U, L, tile = (data[f'{region}.surf.{x}'] for x in ('P', 'U', 'L', 'tile'))
    n = len(P)
    m = bpy.data.meshes.new(region + '.surf')
    m.from_pydata(bl(P.reshape(-1, 3)).tolist(), [], np.arange(n * 4).reshape(-1, 4).tolist())
    for t in TILES:
        m.materials.append(bpy.data.materials.get(t) or material(t, tiled(t)))
    m.polygons.foreach_set('material_index', tile.astype(np.int32))
    corner_uv(m, 'tile', U.reshape(-1, 2))
    corner_uv(m, 'light', L.reshape(-1, 2))
    surfs[region] = bpy.data.objects.new(region + '.surf', m)
    sc.collection.objects.link(surfs[region])
    for kind in ('paint', 'metal', 'atlas', 'lit'):
        V, N, C, UV, T, E = (data[f'{region}.{kind}.{x}'] for x in 'VNCUTE')
        o = mesh(f'{region}.{kind}', V, T, bpy.data.materials.get(kind) or material(kind, solid(kind)), N)
        uv = UV.copy()
        uv[:, 1] = 1 - uv[:, 1]
        corner_uv(o.data, 'tile', uv)
        a = o.data.attributes.new('tint', 'FLOAT_COLOR', 'POINT')
        a.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype(np.float32).ravel())
        a = o.data.attributes.new('lit', 'FLOAT', 'POINT')
        a.data.foreach_set('value', E.astype(np.float32))
        props[region, kind] = o

for i, (p, n, r, watt, color) in enumerate(lamps):
    d = bpy.data.lights.new(f'lamp{i}', 'AREA')
    d.shape, d.size, d.energy, d.color = 'DISK', r * 2, watt, color
    o = bpy.data.objects.new(d.name, d)
    o.location = bl(np.array(p))
    import mathutils
    o.rotation_euler = mathutils.Vector(bl(np.array(n, float))).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = o.visible_glossy = False
    sc.collection.objects.link(o)

if mode == 'render':
    views = json.loads((Path(__file__).parent / 'views.json').read_text())
    sc.render.resolution_x, sc.render.resolution_y = 960, 540
    cy.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cam.data.sensor_fit = 'VERTICAL'
    cam.data.angle = math.radians(68)
    sc.collection.objects.link(cam)
    sc.camera = cam
    only = sys.argv[4:] or list(views)
    for name in only:
        v = views[name]
        cam.location = bl(np.array(v['at'], float))
        cam.rotation_euler = (math.pi / 2 + v.get('pitch', 0), 0, v['yaw'])
        sc.render.filepath = str(out / f'model_{name}.png')
        bpy.ops.render.render(write_still=True)
    sys.exit()

if mode == 'env':
    # 金屬倒影用的環景：遊戲的方向（+x 起算、逆 atan2(z, x)）
    sc.render.resolution_x, sc.render.resolution_y = 512, 256
    cy.use_denoising = True
    sc.view_settings.view_transform = 'Standard'
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam'))
    cam.data.type, cam.data.panorama_type = 'PANO', 'EQUIRECTANGULAR'
    cam.rotation_euler = (math.pi / 2, 0, 0)
    sc.collection.objects.link(cam)
    sc.camera = cam
    for region, at in (('lobby', (8, 2.2, -1)), ('station', (0, 7, -47))):
        cam.location = bl(np.array(at, float))
        sc.render.filepath = str(out / f'env_{region}.png')
        bpy.ops.render.render(write_still=True)
        img = bpy.data.images.load(sc.render.filepath)
        px = np.empty(512 * 256 * 4, np.float32)
        img.pixels.foreach_get(px)
        # Blender：中央朝 -z、往右是 +x；three：u = atan2(z, x) / 2π + .5，差四分之一圈
        img.pixels.foreach_set(np.roll(px.reshape(256, 512, 4), -128, 1).ravel())
        img.save()
    sys.exit()

result = {}
parts = sys.argv[4:] or ['lobby', 'station']


def bake(o, target):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, target=target, margin=3, use_clear=True)


for region in parts:
    o = surfs[region]
    img = bpy.data.images.new(region + '.light', LIGHT, LIGHT, float_buffer=True, alpha=False)
    for m in o.data.materials:
        t = m.node_tree
        n = t.nodes.new('ShaderNodeTexImage')
        n.name = 'target'
        n.image = img
        u = t.nodes.new('ShaderNodeUVMap')
        u.uv_map = 'light'
        t.links.new(u.outputs[0], n.inputs[0])
        t.nodes.active = n
    o.data.uv_layers['light'].active = True
    bake(o, 'IMAGE_TEXTURES')
    px = np.empty(LIGHT * LIGHT * 4, np.float32)
    img.pixels.foreach_get(px)
    result[region] = px.reshape(LIGHT, LIGHT, 4)[::-1, :, :3]
    print(region, 'surf', flush=True)
    for m in o.data.materials:
        for n in [n for n in m.node_tree.nodes if n.name.startswith('target')]:
            m.node_tree.nodes.remove(n)
cy.samples = samples * 3
for (region, kind), o in props.items():
    if kind == 'lit' or region not in parts:
        continue
    # 取樣點往面的中心縮、再離開表面一點，免得埋在隔壁物件裡烘成黑色；原本的物件仍負責擋光
    V, N, T = (data[f'{region}.{kind}.{x}'] for x in 'VNT')
    total, count = np.zeros_like(V), np.zeros(len(V))
    for i in range(3):
        np.add.at(total, T[:, i], V[T].mean(1))
        np.add.at(count, T[:, i], 1)
    total /= np.maximum(count, 1)[:, None]
    o = mesh(f'{region}.{kind}.sample', V + (total - V) * .14 + N * .004, T, bpy.data.materials[kind], N)
    for ray in ('camera', 'diffuse', 'glossy', 'transmission', 'shadow'):
        setattr(o, 'visible_' + ray, False)
    for name, form, values in (('tint', 'FLOAT_COLOR', np.ones((len(V), 4)) * .5), ('lit', 'FLOAT', np.zeros(len(V)))):
        o.data.attributes.new(name, form, 'POINT').data.foreach_set('color' if name == 'tint' else 'value', values.astype(np.float32).ravel())
    corner_uv(o.data, 'tile', np.zeros((len(V), 2)))
    a = o.data.color_attributes.new('baked', 'FLOAT_COLOR', 'POINT')
    o.data.color_attributes.active_color = a
    bake(o, 'VERTEX_COLORS')
    c = np.empty(len(o.data.vertices) * 4, np.float32)
    o.data.color_attributes['baked'].data.foreach_get('color', c)
    result[f'{region}.{kind}'] = c.reshape(-1, 4)[:, :3]
    print(region, kind, flush=True)
for region in parts:
    np.savez(out / f'light_{region}.npz', **{key: v for key, v in result.items() if key.split('.')[0] == region})
