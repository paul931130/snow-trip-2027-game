"""步驟 3（一般 Python）：把幾何和烘好的光寫成遊戲用的 GLB 與 WebP。

用法：python3 pack.py <工作資料夾> <輸出資料夾>
"""
import json
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

TILES = ['clay', 'floorL', 'floorS', 'panel', 'ribs', 'tactile', 'flat']
GAIN = 6.     # 頂點色的上限（線性），遊戲端用材質顏色乘回來
LIGHT = 1024
EXPOSE = {'lobby': .66, 'station': .84}   # 烘好的光乘上這個倍率再進遊戲


def srgb(v):
    v = np.clip(v, 0, 1)
    return np.where(v <= .0031308, v * 12.92, 1.055 * v ** (1 / 2.4) - .055)


class Glb:
    def __init__(self):
        self.bin, self.j = b'', {'asset': {'version': '2.0', 'generator': 'tools/kansai/pack.py'}, 'scene': 0, 'scenes': [{'nodes': []}],
                                 'nodes': [], 'meshes': [], 'accessors': [], 'bufferViews': [], 'buffers': []}

    def put(self, a, kind, target, norm=False, bounds=False):
        code = {np.dtype('float32'): 5126, np.dtype('uint16'): 5123, np.dtype('uint32'): 5125, np.dtype('int8'): 5120}[a.dtype]
        self.bin += b'\0' * (-len(self.bin) % 4)
        self.j['bufferViews'].append({'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': a.nbytes, 'target': target,
                                      **({'byteStride': a.strides[0]} if target == 34962 else {})})
        self.bin += a.tobytes()
        d = {'bufferView': len(self.j['bufferViews']) - 1, 'componentType': code, 'count': len(a), 'type': kind}
        if norm:
            d['normalized'] = True
        if bounds:
            d['min'], d['max'] = a.min(0).tolist(), a.max(0).tolist()
        self.j['accessors'].append(d)
        return len(self.j['accessors']) - 1

    def mesh(self, name, V, T, uv=None, uv1=None, color=None, normal=None):
        name = name.replace('.', '_')   # three 會把節點名稱裡的句點拿掉
        at = {'POSITION': self.put(V.astype(np.float32), 'VEC3', 34962, bounds=True)}
        if uv is not None:
            at['TEXCOORD_0'] = self.put(uv.astype(np.float32), 'VEC2', 34962)
        if uv1 is not None:
            at['TEXCOORD_1'] = self.put(np.round(uv1 * 65535).astype(np.uint16), 'VEC2', 34962, True)
        if color is not None:
            c = np.c_[np.clip(color / GAIN, 0, 1), np.ones(len(color))]
            at['COLOR_0'] = self.put(np.round(c * 65535).astype(np.uint16), 'VEC4', 34962, True)
        if normal is not None:
            at['NORMAL'] = self.put(normal.astype(np.float32), 'VEC3', 34962)
        T = T.reshape(-1, 1)
        index = self.put(T.astype(np.uint16 if len(V) < 65535 else np.uint32), 'SCALAR', 34963)
        self.j['meshes'].append({'name': name, 'primitives': [{'attributes': at, 'indices': index}]})
        self.j['nodes'].append({'name': name, 'mesh': len(self.j['meshes']) - 1})
        self.j['scenes'][0]['nodes'].append(len(self.j['nodes']) - 1)
        print(f'{name:18}{len(V):7} 頂點{len(T) // 3:7} 三角形')

    def save(self, path):
        self.bin += b'\0' * (-len(self.bin) % 4)
        self.j['buffers'] = [{'byteLength': len(self.bin)}]
        head = json.dumps(self.j, separators=(',', ':')).encode()
        head += b' ' * (-len(head) % 4)
        path.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(head) + len(self.bin)) + struct.pack('<II', len(head), 0x4E4F534A) + head +
                         struct.pack('<II', len(self.bin), 0x004E4942) + self.bin)


def tidy(light, rects, passes):
    """每塊各自去雜點，不讓隔壁的光滲進來；再把邊緣往外補。"""
    out = np.zeros_like(light)
    for (x, y, w, h), n in zip(rects, passes):
        a = light[y:y + h, x:x + w]
        # 反覆 3×3 平滑（邊緣重複）；地板少做幾次，留住物件腳邊的影子
        for _ in range(n):
            p = np.pad(a, ((1, 1), (1, 1), (0, 0)), 'edge')
            a = (p[:-2, 1:-1] + 2 * p[1:-1, 1:-1] + p[2:, 1:-1]) / 4
            p = np.pad(a, ((1, 1), (1, 1), (0, 0)), 'edge')
            a = (p[1:-1, :-2] + 2 * p[1:-1, 1:-1] + p[1:-1, 2:]) / 4
        y0, x0 = max(0, y - 2), max(0, x - 2)
        b = np.pad(a, ((y - y0, 2), (x - x0, 2), (0, 0)), 'edge')[:LIGHT - y0, :LIGHT - x0]
        out[y0:y0 + b.shape[0], x0:x0 + b.shape[1]] = b
    return out


def floor_dark(baked, T, n):
    """頂點埋在別的物件裡會烘成全黑；同一個三角形裡太暗的點往最亮的點拉。"""
    lum = baked.mean(1)
    best = np.zeros(n)
    top = lum[T].max(1)
    for i in range(3):
        np.maximum.at(best, T[:, i], top)
    want = np.maximum(lum, .42 * best)
    tint = np.where(lum[:, None] > 1e-4, baked / np.maximum(lum, 1e-4)[:, None], 1)
    return tint * want[:, None]


def weld(baked, V, N):
    """位置和朝向相同的頂點取平均，拼起來的平面才不會一塊一塊的。"""
    _, group = np.unique(np.c_[np.round(V, 2), np.round(N, 1)] + 0., axis=0, return_inverse=True)
    group = group.ravel()
    total = np.zeros((group.max() + 1, 3))
    np.add.at(total, group, baked)
    return (total / np.bincount(group)[:, None])[group]


def main(work, out):
    out.mkdir(parents=True, exist_ok=True)
    data = np.load(work / 'scene.npz')
    light = {key: v for r in ('lobby', 'station') for key, v in np.load(work / f'light_{r}.npz').items()}
    glb, meta = Glb(), {'gain': GAIN, 'light': {}}
    for region in ('lobby', 'station'):
        P, U, L, tile, rects = (data[f'{region}.surf.{x}'] for x in ('P', 'U', 'L', 'tile', 'rects'))
        img = tidy(light[region], rects, [4 if TILES[t].startswith('floor') else 22 for t in tile]) * EXPOSE[region]
        level = 0 if region == 'lobby' else 5
        for p, (x, y, w, h), t in zip(P, rects, tile):
            if TILES[t] == 'floorS' and abs(p[0, 1] - 5.006) < 1e-3:   # 地板上的兩條深色帶
                img[y - 2:y + h + 2, x - 2:x + w + 2] *= .42
        used = np.concatenate([img[y:y + h, x:x + w].reshape(-1, 3) for x, y, w, h in rects])
        top = float(np.quantile(used.max(1), .995))
        print(region, '光影上限', round(top, 2), '中位數', round(float(np.median(used)), 3))
        meta['light'][region] = round(top, 4)
        Image.fromarray(np.round(srgb(img / top) * 255).astype(np.uint8)).save(out / f'{region}-light.webp', quality=86, method=6)
        for i, name in enumerate(TILES):
            for part, pick in ((name, tile == i),):
                groups = [(part, pick)]
                if name.startswith('floor'):
                    flat = np.abs(P[:, 0, 1] - level) < .03
                    groups = [(part, pick & flat), (part + '-solid', pick & ~flat)]
                for label, sel in groups:
                    if not sel.any():
                        continue
                    n = sel.sum()
                    T = (np.arange(n)[:, None, None] * 4 + np.array([[0, 1, 2], [0, 2, 3]])).reshape(-1, 3)
                    glb.mesh(f'{region}.{label}', P[sel].reshape(-1, 3), T, U[sel].reshape(-1, 2), L[sel].reshape(-1, 2))
        get = lambda kind: [data[f'{region}.{kind}.{x}'] for x in 'VNCUTE']
        def lit(kind):
            V, N, C, UV, T, E = get(kind)
            b = weld(floor_dark(light[f'{region}.{kind}'], T, len(V)), V, N) * EXPOSE[region]
            return V, N, np.where(E[:, None] > 0, C * E[:, None], C * b), UV, T
        V, N, C, UV, T = lit('paint')
        v2, _, c2, _, t2, e2 = get('lit')
        glb.mesh(f'{region}.paint', np.concatenate([V, v2]), np.concatenate([T, t2 + len(V)]), color=np.concatenate([C, c2 * e2[:, None]]))
        V, N, C, UV, T = lit('metal')
        glb.mesh(f'{region}.metal', V, T, color=C, normal=N)
        V, N, C, UV, T = lit('atlas')
        glb.mesh(f'{region}.atlas', V, T, uv=UV, color=C)
        V, *_, T, _ = get('glass')
        glb.mesh(f'{region}.glass', V, T)
        env = work / f'env_{region}.png'
        if env.exists():
            Image.open(env).convert('RGB').filter(ImageFilter.GaussianBlur(9)).save(out / f'{region}-env.webp', quality=85)
    glb.j['extras'] = meta
    glb.save(out / 'kansai.glb')
    Image.open(work / 'atlas.png').save(out / 'signs.webp', quality=88, method=6)
    for name in TILES:
        Image.open(work / f'{name}.png').save(out / f'{name}.webp', quality=95, method=6)
    total = sum(f.stat().st_size for f in out.iterdir())
    for f in sorted(out.iterdir()):
        print(f'{f.name:22}{f.stat().st_size / 1024:8.0f} KB')
    print(f'合計 {total / 1024 / 1024:.2f} MB')


if __name__ == '__main__':
    main(Path(sys.argv[1]), Path(sys.argv[2]))
