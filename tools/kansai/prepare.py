"""步驟 1（一般 Python）：配置場景、排看板圖集與光影貼圖座標，寫成 Blender 要讀的檔案。

用法：python3 prepare.py <工作資料夾>
"""
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

import scene
import textures as X

ATLAS = (4096, 2048)
LIGHT = 1024


def shelves(sizes, W, H, pad):
    """高到矮排成一列一列；回傳左上角。放不下就丟錯。"""
    order = sorted(range(len(sizes)), key=lambda i: (-sizes[i][1], -sizes[i][0]))
    pos, rows, y = [None] * len(sizes), [], 0
    for i in order:
        w, h = sizes[i][0] + pad * 2, sizes[i][1] + pad * 2
        row = next((r for r in rows if r[0] + w <= W and h <= r[2]), None)
        if row is None:
            if y + h > H:
                raise ValueError('圖集放不下')
            row = [0, y, h]
            rows.append(row)
            y += h
        pos[i] = (row[0] + pad, row[1] + pad)
        row[0] += w
    return pos


def main(out):
    out.mkdir(parents=True, exist_ok=True)
    k = scene.make()
    for name, (fn, *_ ) in X.TILES.items():
        fn().save(out / f'{name}.png')

    names = list(k.cards)
    for scale in (1, .95, .9, .85, .8, .75, .7, .6):
        images = [k.cards[n] if scale == 1 else k.cards[n].resize([max(4, round(s * scale)) for s in k.cards[n].size], Image.LANCZOS) for n in names]
        try:
            pos = shelves([i.size for i in images], *ATLAS, 3)
            break
        except ValueError:
            continue
    print('看板縮放', scale)
    atlas, where = Image.new('RGB', ATLAS, '#777777'), {}
    for n, im, (x, y) in zip(names, images, pos):
        w, h = im.size
        a = np.asarray(im)
        atlas.paste(Image.fromarray(np.pad(a, ((3, 3), (3, 3), (0, 0)), 'edge')), (x - 3, y - 3))
        where[n] = ((x + .5) / ATLAS[0], (y + .5) / ATLAS[1], (w - 1) / ATLAS[0], (h - 1) / ATLAS[1])
    atlas.save(out / 'atlas.png')

    data = {}
    for region in ('lobby', 'station'):
        quads = [(t, *q) for (r, t), v in k.surf.items() if r == region for q in v]
        # 每塊牆地一張小圖；密度調到剛好塞滿
        dims = [(np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[3] - p[0]), d) for _, p, _, d in quads]
        dims = [(max(np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[2] - p[3])), max(np.linalg.norm(p[3] - p[0]), np.linalg.norm(p[2] - p[1])), d) for _, p, _, d in quads]
        gain = 4.
        while True:
            sizes = [(min(LIGHT - 8, max(4, math.ceil(w * d * gain))), min(LIGHT - 8, max(4, math.ceil(h * d * gain)))) for w, h, d in dims]
            turn = [h > w for w, h in sizes]
            try:
                pos = shelves([(h, w) if t else (w, h) for (w, h), t in zip(sizes, turn)], LIGHT, LIGHT, 2)
                break
            except ValueError:
                gain *= .97
        print(region, '光影貼圖密度 ×', round(gain, 2))
        P, U, L, tile = [], [], [], []
        rects = []
        for (t, p, uv, _), (w, h), turned, (x, y) in zip(quads, sizes, turn, pos):
            a, b = (h, w) if turned else (w, h)
            rects.append((x, y, a, b))
            corner = [(0, 0), (1, 0), (1, 1), (0, 1)]
            if turned:
                corner = [(v, u) for u, v in corner]
            P.append(p); U.append(uv); tile.append(list(X.TILES).index(t))
            L.append([((x + .5 + u * (a - 1)) / LIGHT, (y + .5 + v * (b - 1)) / LIGHT) for u, v in corner])
        data |= {f'{region}.surf.P': np.array(P), f'{region}.surf.U': np.array(U), f'{region}.surf.L': np.array(L),
                 f'{region}.surf.tile': np.array(tile), f'{region}.surf.rects': np.array(rects)}
        for (r, kind), parts in k.prop.items():
            if r != region:
                continue
            V, N, C, UV, T, E, base = [], [], [], [], [], [], 0
            for v, n, c, uv, tri, lit, card in parts:
                if card is not None:
                    x, y, w, h = where[card]
                    uv = uv * (w, h) + (x, y)
                V.append(v); N.append(n); C.append(c); UV.append(uv); T.append(tri + base)
                E.append(np.full(len(v), lit, float))
                base += len(v)
            for key, a in zip('VNCUTE', (V, N, C, UV, T, E)):
                data[f'{region}.{kind}.{key}'] = np.concatenate(a)
    np.savez(out / 'scene.npz', **data)
    (out / 'lamps.json').write_text(json.dumps([[*map(list, (p, n)), r, w, list(c)] for p, n, r, w, c in k.lamps]))


if __name__ == '__main__':
    main(Path(sys.argv[1]))
