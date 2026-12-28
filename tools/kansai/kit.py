"""幾何工具：把場景收成少數幾個 mesh。座標與遊戲相同（x 右、y 上、z 朝玩家出發處）。

surf：大片牆地，重複貼圖＋光影貼圖。其他種類是小物件，光影存在頂點色：
paint 一般、metal 帶倒影、atlas 看板圖集、lit 自發光、glass 玻璃（不烘光）。
"""
import math
from collections import defaultdict
from contextlib import contextmanager

import numpy as np

UP = np.array([0., 1, 0])


def rgb(c):
    """sRGB 0xrrggbb → 線性。"""
    if not isinstance(c, int):
        return np.array(c, float)
    v = np.array([c >> 16 & 255, c >> 8 & 255, c & 255]) / 255
    return np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)


def unit(v):
    v = np.asarray(v, float)
    return v / (np.linalg.norm(v) or 1)


class Kit:
    def __init__(self):
        self.surf = defaultdict(list)   # (區, 貼圖) → [(4 點, 4 uv, 每公尺像素)]
        self.prop = defaultdict(list)   # (區, 種類) → [(V, N, C, UV, T, 自發光, 圖卡)]
        self.cards = {}
        self.lamps = []                 # (位置, 方向, 半徑, 功率, 顏色)
        self.region = 'lobby'
        self.warmth = (1, .9, .77)      # 燈光預設顏色
        self.M = np.eye(4)

    @contextmanager
    def at(self, x=0, y=0, z=0, yaw=0):
        old, c, s = self.M, math.cos(yaw), math.sin(yaw)
        self.M = old @ np.array([[c, 0, s, x], [0, 1, 0, y], [-s, 0, c, z], [0, 0, 0, 1.]])
        yield
        self.M = old

    def tf(self, p):
        return np.asarray(p, float) @ self.M[:3, :3].T + self.M[:3, 3]

    # ---------- 大面 ----------
    def quad(self, tile, pts, uv, dens=10):
        self.surf[self.region, tile].append((self.tf(pts), np.asarray(uv, float), dens))

    def rect(self, tile, c, w, h, n, size, dens=10, shift=(0, 0)):
        """中心 c、寬 w、高 h、面向 n 的矩形；貼圖對齊世界座標，拼接處不會錯開。"""
        c, n = np.asarray(c, float), unit(n)
        if abs(n[1]) > .9:
            u, v = np.array([1., 0, 0]), np.array([0, 0, -1. if n[1] > 0 else 1.])
        else:
            u, v = unit(np.cross(UP, n)), UP
        pts = np.array([c + u * a * w / 2 + v * b * h / 2 for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        uv = np.stack([(pts @ u + shift[0]) / size[0], (pts @ v + shift[1]) / size[1]], 1)
        self.quad(tile, pts, uv, dens)

    def block(self, tile, c, s, size, dens=10, faces='nsewt', shift=(0, 0)):
        """方塊只留看得到的面：n=-z s=+z e=+x w=-x t=上 b=下。"""
        (x, y, z), (w, h, d) = c, s
        for f in faces:
            if f == 's': self.rect(tile, (x, y, z + d / 2), w, h, (0, 0, 1), size, dens, shift)
            if f == 'n': self.rect(tile, (x, y, z - d / 2), w, h, (0, 0, -1), size, dens, shift)
            if f == 'e': self.rect(tile, (x + w / 2, y, z), d, h, (1, 0, 0), size, dens, shift)
            if f == 'w': self.rect(tile, (x - w / 2, y, z), d, h, (-1, 0, 0), size, dens, shift)
            if f == 't': self.rect(tile, (x, y + h / 2, z), w, d, (0, 1, 0), size, dens, shift)
            if f == 'b': self.rect(tile, (x, y - h / 2, z), w, d, (0, -1, 0), size, dens, shift)

    # ---------- 小物件 ----------
    def mesh(self, V, N, T, color, kind='paint', UV=None, card=None, lit=0):
        V, N = np.asarray(V, float), np.asarray(N, float)
        C = np.broadcast_to(rgb(color), V.shape).copy()
        UV = np.zeros((len(V), 2)) if UV is None else np.asarray(UV, float)
        T = np.array(T, int)
        g = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]])
        wrong = (g * N[T].sum(1)).sum(1) < 0      # 三角形的正面要和法線同側
        T[wrong] = T[wrong][:, ::-1]
        self.prop[self.region, kind].append((self.tf(V), N @ self.M[:3, :3].T, C, UV, T, lit, card))

    def poly(self, color, pts, kind='paint', two=False, **kw):
        """平面凸多邊形，逆時針為正面。"""
        p = np.asarray(pts, float)
        n = unit(np.cross(p[1] - p[0], p[2] - p[0]))
        T = [(0, i, i + 1) for i in range(1, len(p) - 1)]
        self.mesh(p, [n] * len(p), T, color, kind, **kw)
        if two:
            self.mesh(p[::-1], [-n] * len(p), T, color, kind, **kw)

    def box(self, color, x, y, z, w, h, d, r=0, kind='paint', tilt=0, skip='', lit=0):
        """tilt 繞 z 軸；r 是倒角。skip 略過看不到的面。"""
        half = np.array([w, h, d]) / 2
        ct, st = math.cos(tilt), math.sin(tilt)
        R = np.array([[ct, -st, 0], [st, ct, 0], [0, 0, 1.]])
        V, N, T, keep = [], [], [], {}
        for axis in range(3):
            for s in (-1, 1):
                if 'wbn'[axis] in skip and s < 0 or 'ets'[axis] in skip and s > 0:
                    continue
                a, b = (axis + 1) % 3, (axis + 2) % 3
                n = np.zeros(3)
                n[axis] = s
                base = len(V)
                for p, q in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    v = np.zeros(3)
                    v[axis] = s * half[axis]
                    v[a], v[b] = p * (half[a] - r), q * (half[b] - r)
                    corner = [0, 0, 0]
                    corner[axis], corner[a], corner[b] = s, p, q
                    keep[axis, tuple(corner)] = len(V)
                    V.append(v)
                    N.append(n)
                T += [(base, base + 1, base + 2), (base, base + 2, base + 3)] if s > 0 else [(base, base + 2, base + 1), (base, base + 3, base + 2)]
        if r and not skip:
            def tri(i, j, k, out):
                g = np.cross(V[j] - V[i], V[k] - V[i])
                T.append((i, j, k) if g @ out > 0 else (i, k, j))
            for axis in range(3):
                a, b = (axis + 1) % 3, (axis + 2) % 3
                for p in (-1, 1):
                    for q in (-1, 1):
                        ends = []
                        for s in (-1, 1):
                            c = [0, 0, 0]
                            c[axis], c[a], c[b] = s, p, q
                            ends.append(tuple(c))
                        out = np.zeros(3)
                        out[a], out[b] = p, q
                        i, j, k, l = keep[a, ends[0]], keep[a, ends[1]], keep[b, ends[1]], keep[b, ends[0]]
                        tri(i, j, k, out)
                        tri(i, k, l, out)
            for c in [(i, j, k) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]:
                tri(keep[0, c], keep[1, c], keep[2, c], np.array(c, float))
        self.mesh(np.array(V) @ R.T + (x, y, z), np.array(N) @ R.T, T, color, kind, lit=lit)

    def rod(self, color, a, b, r, n=8, r2=None, kind='metal', caps=False, lit=0):
        a, b = np.asarray(a, float), np.asarray(b, float)
        r2 = r if r2 is None else r2
        ax = unit(b - a)
        u = unit(np.cross(ax, (1, 0, 0) if abs(ax[0]) < .8 else (0, 1, 0)))
        v = np.cross(ax, u)
        ring = [u * math.cos(t) + v * math.sin(t) for t in np.arange(n) * 2 * math.pi / n]
        V = [a + d * r for d in ring] + [b + d * r2 for d in ring]
        N = ring + ring
        T = [t for i in range(n) for t in ((i, (i + 1) % n, n + (i + 1) % n), (i, n + (i + 1) % n, n + i))]
        self.mesh(V, N, T, color, kind, lit=lit)
        if caps:
            for c, rr, s in ((a, r, -1), (b, r2, 1)):
                pts = [c + d * rr for d in ring]
                self.poly(color, pts if s > 0 else pts[::-1], kind, lit=lit)

    def tube(self, color, pts, r, n=8, kind='metal'):
        pts = [np.asarray(p, float) for p in pts]
        V, N, T = [], [], []
        u = None
        for i, p in enumerate(pts):
            ax = unit(pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)])
            if u is None:
                u = unit(np.cross(ax, (1, 0, 0) if abs(ax[0]) < .8 else (0, 1, 0)))
            u = unit(u - ax * (u @ ax))
            v = np.cross(ax, u)
            for t in np.arange(n) * 2 * math.pi / n:
                d = u * math.cos(t) + v * math.sin(t)
                V.append(p + d * r)
                N.append(d)
            if i:
                k = (i - 1) * n
                for j in range(n):
                    T += [(k + j, k + (j + 1) % n, k + n + (j + 1) % n), (k + j, k + n + (j + 1) % n, k + n + j)]
        self.mesh(V, N, T, color, kind)

    def lathe(self, color, profile, n=20, kind='paint', squash=(1, 1), lit=0):
        """profile：[(半徑, y)]，由下往上。"""
        V, N, T = [], [], []
        m = len(profile)
        for i, (r, y) in enumerate(profile):
            p, q = profile[max(i - 1, 0)], profile[min(i + 1, m - 1)]
            nr, ny = unit((q[1] - p[1], p[0] - q[0]))
            for t in np.arange(n) * 2 * math.pi / n:
                V.append((r * math.cos(t) * squash[0], y, r * math.sin(t) * squash[1]))
                N.append((nr * math.cos(t), ny, nr * math.sin(t)))
            if i:
                k = (i - 1) * n
                for j in range(n):
                    T += [(k + j, k + n + (j + 1) % n, k + (j + 1) % n), (k + j, k + n + j, k + n + (j + 1) % n)]
        self.mesh(V, N, T, color, kind, lit=lit)

    def prism(self, color, poly, depth, place, kind='paint', smooth=False):
        """把 2D 凸多邊形（逆時針）沿局部 +z 擠出 depth；place(x, y, z) 轉成 3D。"""
        f = np.array([place(x, y, depth) for x, y in poly], float)
        b = np.array([place(x, y, 0) for x, y in poly], float)
        middle = (f.mean(0) + b.mean(0)) / 2
        for face in [f, b, *([b[i], b[(i + 1) % len(poly)], f[(i + 1) % len(poly)], f[i]] for i in range(len(poly)))]:
            face = np.array(face)
            out = np.cross(face[1] - face[0], face[2] - face[0]) @ (face.mean(0) - middle) > 0
            self.poly(color, face if out else face[::-1], kind)

    # ---------- 看板 ----------
    def card(self, name, image, x, y, z, w, h, n=(0, 0, 1), lit=1.0, kind='atlas', tint=0xffffff, frame=0):
        """lit > 0 自發光（燈箱、螢幕）；0 則吃現場光（海報、商品）。"""
        self.cards.setdefault(name, image() if callable(image) else image)
        n = unit(n)
        if abs(n[1]) > .99:
            u, v = np.array([0, 0, 1.]), np.array([1., 0, 0])   # 地貼：給面向 +x 的人看
        else:
            u = unit(np.cross(UP, n))
            v = np.cross(n, u)
        c = np.array([x, y, z], float)
        P = [c + u * a * w / 2 + v * b * h / 2 for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        self.mesh(P, [n] * 4, [(0, 1, 2), (0, 2, 3)], tint, kind, [(0, 1), (1, 1), (1, 0), (0, 0)], name, lit)
        if frame:
            back = c - n * (frame + .004)
            Q = [back + n * frame + u * a * (w / 2 + frame) + v * b * (h / 2 + frame) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
            Q = [q - n * .004 for q in Q]
            B = [q - n * frame * 1.6 for q in Q]
            self.poly(0x202329, Q)
            self.poly(0x202329, B[::-1])
            for i in range(4):
                self.poly(0x202329, [B[i], B[(i + 1) % 4], Q[(i + 1) % 4], Q[i]])

    def lamp(self, x, y, z, power, r=.12, color=None, n=(0, -1, 0)):
        color = color or self.warmth
        p = self.tf((x, y, z))
        self.lamps.append((p, unit(np.asarray(n, float) @ self.M[:3, :3].T), r, power, color))

    def downlight(self, x, y, z, power=0, r=.15, glow=5.):
        self.lathe(0xd8d6d0, [(r + .035, y - .012), (r, y - .016)], 14)
        ring = [(x + r * math.cos(t), y - .014, z - r * math.sin(t)) for t in np.arange(12) * math.pi / 6]
        self.prop[self.region, 'paint'][-1][0][:] += (x, 0, z)
        self.poly(np.array([1, .88, .7]), ring[::-1], 'lit', lit=glow)
        if power:
            self.lamp(x, y - .06, z, power, r)
