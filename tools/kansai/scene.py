"""關西機場 T1 到達大廳 → 關西空港站改札的場景配置。碰撞與路線在 src/world/kansai.js，這裡的位置要和它一致。"""
import math
import random

import numpy as np

import textures as X
from kit import Kit, rgb

F2, TOP, FOOT, GX = 5, 5, 14, 6.4
CLAY, FL, FS, PANEL, RIB, TAC, FLAT = [X.TILES[k][1:] for k in ('clay', 'floorL', 'floorS', 'panel', 'ribs', 'tactile', 'flat')]
STEEL, DARK, GREY, WHITE = 0xc4c8ca, 0x1d2025, 0x74797d, 0xe9e7e1
BLUE_GLASS = (.35, .5, .56)
WARM = np.array([1, .87, .68])


def pave(k, x, z, w, d, y=0):
    k.rect('tactile', (x, y + .008, z), w, d, (0, 1, 0), TAC, 7)


# ---------- 設備 ----------
def lamp_post(k, x, z):
    """白色燈柱＋黃色燈頭（到達大廳照片前景）。"""
    with k.at(x, 0, z):
        k.lathe(WHITE, [(.13, 0), (.13, .05), (.075, .07), (.06, 4.3), (.05, 4.55), (.0, 4.57)], 14)
        k.box(0xcfd0cd, 0, 4.42, 0, .5, .1, .14, .02)
        for s in (-1, 1):
            k.tube(0xb9bcbc, [(s * .2, 4.4, 0), (s * .45, 4.62, 0), (s * .8, 4.66, 0), (s * 1.02, 4.52, 0)], .017, 6)
            with k.at(s * .72, 4.4, 0):
                k.lathe(0xf4c90e, [(.31, 0), (.33, .03), (.3, .075), (.2, .11), (.18, .17), (.0, .18)], 18, squash=(1.05, .66))
                for i in (-2, -1, 0, 1, 2):
                    k.box(0xdba800, i * .085, .1, 0, .022, .075, .3)
                k.poly(np.array([1, .93, .72]), [(.29 * math.cos(-t), .005, .18 * math.sin(-t)) for t in np.arange(14) * math.pi / 7][::-1][::-1], 'lit', two=True, lit=3)


def air_tower(k, x, z):
    """藍色立柱（空調／資訊柱）。"""
    with k.at(x, 0, z):
        k.box(0x23292e, 0, .06, 0, 1.06, .12, 1.06)
        k.box(0x4a87ab, 0, 1.92, 0, 1.12, 3.6, 1.12, .05)
        k.box(0x3a6f90, 0, 3.86, 0, 1.2, .3, 1.2, .05)
        for y in (.6, 1.4, 2.72, 3.3):
            k.box(0x2b5a78, 0, y, 0, 1.126, .012, 1.126, skip='tb')
        for s in (-1, 1):
            for i in range(9):
                k.box(0x1c3646, 0, 3.02 + i * .06, s * .563, .86, .022, .012)
                k.box(0x1c3646, s * .563, 3.02 + i * .06, 0, .012, .022, .86)
        for n, p in (((0, 0, 1), (0, 1.9, .575)), ((0, 0, -1), (0, 1.9, -.575)), ((1, 0, 0), (.575, 1.9, 0)), ((-1, 0, 0), (-.575, 1.9, 0))):
            k.card('tower', tower_card, *p, .72, 1.3, n, lit=0)


def tower_card():
    c = X.Card(.72, 1.3, X.NAVY, 190)
    c.text('4', .1, .1, .09, '#f2c200')
    c.text('国際線出発', .3, .08, .05, maxw=.62)
    c.text('Int\'l Departures', .3, .125, .032, '#cfd6e6', maxw=.62)
    c.text('2', .1, .25, .09, '#f2c200')
    c.text('鉄道・国内線', .3, .23, .05, maxw=.62)
    c.text('Railways', .3, .275, .032, '#cfd6e6', maxw=.62)
    c.text('1', .1, .4, .09, '#f2c200')
    c.text('国際線到着', .3, .38, .05, maxw=.62)
    c.text('Int\'l Arrivals', .3, .425, .032, '#cfd6e6', maxw=.62)
    c.rect('#ffffff', .08, .52, .84, .004)
    for i in range(7):
        c.rect('#cfd6e6', .08, .57 + i * .055, .1, .025)
        c.rect('#8b97b0', .24, .57 + i * .055, .4 + i % 3 * .1, .025)
    return c.done()


def carts(k, x, z, n, axis='x', step=.27):
    for i in range(n):
        o = (i - (n - 1) / 2) * step
        with k.at(x + (o if axis == 'x' else 0), 0, z + (o if axis == 'z' else 0), 0 if axis == 'x' else math.pi / 2):
            for s in (-1, 1):
                k.tube(0xb8bdc0, [(-.46, 1.02, s * .27), (-.4, .55, s * .27), (-.34, .2, s * .27), (.46, .17, s * .2)], .016, 6)
                k.rod(DARK, (.36, .06, s * .2 - .02), (.36, .06, s * .2 + .02), .06, 8, kind='paint', caps=True)
                k.rod(DARK, (-.28, .07, s * .27 - .02), (-.28, .07, s * .27 + .02), .07, 8, kind='paint', caps=True)
            k.rod(0x1d5d9c, (-.47, 1.03, -.3), (-.47, 1.03, .3), .026, 8, kind='paint', caps=True)
            for y in (.45, .62, .78):
                k.rod(0xb8bdc0, (-.4, y, -.27), (-.4, y, .27), .009, 5)
            k.box(0xa9aeb1, .05, .19, 0, .74, .02, .42)
            k.box(0x2f7fb4, -.43, .88, 0, .02, .16, .44)


def bench(k, x, z, n, yaw=0):
    """黑色連排椅；椅背在局部 -z。"""
    with k.at(x, 0, z, yaw):
        w = .6
        k.box(0x9ba0a3, 0, .36, 0, n * w, .06, .09, kind='metal')
        for i in range(n):
            o = (i - (n - 1) / 2) * w
            seat = [(.27, .455), (.22, .43), (-.17, .405), (-.22, .43), (-.3, .86), (-.33, .85), (-.25, .4), (-.18, .37), (.22, .395), (.28, .43)]
            for a, b, c, d in ((0, 1, 8, 9), (1, 2, 7, 8), (2, 3, 6, 7), (3, 4, 5, 6)):
                p = [seat[j] for j in (a, b, c, d)]
                k.prism(0x23272e, [(u, v) for u, v in p], .54, lambda u, v, t, o=o: (o - .27 + t, v, u))
        for s in ([-1, 1] if n < 4 else [-1, 0, 1]):
            o = s * (n * w / 2 - .3)
            k.box(0x9ba0a3, o, .18, 0, .05, .34, .07, kind='metal')
            k.box(0x9ba0a3, o, .025, 0, .07, .04, .56, .012, kind='metal')
        for i in range(n + 1):
            o = (i - n / 2) * w
            k.tube(0xb4b9bb, [(o, .38, -.18), (o, .62, -.2), (o, .63, .16), (o, .4, .18)], .014, 5)


def stall(k, x, z, seed):
    """白底密排禮盒圖樣的展售台，上面堆著商品。"""
    rng = random.Random(seed)
    with k.at(x, 0, z):
        k.box(WHITE, 0, .47, 0, 3.1, .94, .92, skip='b')
        k.box(0xf4f2ee, 0, .955, 0, 3.16, .03, .98, .01)
        name = f'boxes{seed % 3}'
        img = lambda: X.pattern_boxes(3.1, .8, 110, seed % 3 + 5)
        for s in (-1, 1):
            k.card(name, img, 0, .48, s * .466, 3.04, .8, (0, 0, s), lit=0)
            k.card(f'side{seed % 3}', lambda: X.pattern_boxes(.9, .8, 110, seed % 3 + 5), s * 1.556, .48, 0, .86, .8, (s, 0, 0), lit=0)
        tones = [0xb58a5a, 0x7d2f2b, 0x2f3e52, 0xe8e2d4, 0xc8a24a, 0x3d5a45]
        for r in (-.28, 0, .28):
            u = -1.42
            while u < 1.3:
                c, h, m = rng.choice(tones), rng.uniform(.06, .17), rng.randint(2, 4)
                for _ in range(m):
                    if u > 1.36:
                        break
                    k.box(c, u + .07, .97 + h / 2, r, .13, h, .2, skip='b')
                    u += .145
                u += .05
        if seed % 2:
            k.box(0xefece6, 0, 1.52, -.42, 3.0, .3, .05)
            for s in (-1, 1):
                k.box(0xa9a59c, s * 1.45, 1.15, -.42, .04, .5, .04)


def banner(k, x, z, i):
    """立桿布旗。"""
    with k.at(x, 0, z):
        k.box(0x2b2e33, 0, .035, 0, .46, .07, .46, .015)
        k.rod(0xdddddd, (0, .06, 0), (0, 3.55, 0), .026, 8)
        k.rod(0xdddddd, (0, 3.45, 0), (.84, 3.45, 0), .014, 6)
        def art(i=i):
            c = X.Card(.78, 1.9, ['#2f86b5', '#c2577c'][i], 110)
            c.rect('#ffffff', .12, .08, .76, .2, .02)
            c.text('おみやげ', .5, .18, .075, ['#2f86b5', '#c2577c'][i], 'c', .66)
            for j, t in enumerate('関西名産'):
                c.text(t, .5, .4 + j * .13, .11, '#ffffff', 'c')
            return c.done()
        for s in (-1, 1):
            k.card(f'flag{i}', art, .43, 2.47, s * .004, .78, 1.9, (0, 0, s), lit=0)


def planter(k, x, z, w=2.6, d=1.4):
    rng = random.Random(11)
    with k.at(x, 0, z):
        k.box(0xb9b4a9, 0, .26, 0, w, .52, d, .03)
        k.box(0x3b2f25, 0, .525, 0, w - .14, .012, d - .14)
        def leaf(p, s):
            a, b = rng.uniform(0, 6.3), rng.uniform(-.7, .7)
            u = np.array([math.cos(a) * math.cos(b), math.sin(b), math.sin(a) * math.cos(b)]) * s
            v = np.array([-math.sin(a), .25, math.cos(a)]) * s * .42
            p = np.asarray(p)
            k.poly(rng.choice([0x4c6b38, 0x5f8045, 0x3a5730, 0x77934f]), [p - u, p - v, p + u, p + v], two=True)
        for _ in range(230):
            leaf((rng.uniform(-w / 2 + .1, w / 2 - .1), .56 + rng.random() ** 1.6 * .42, rng.uniform(-d / 2 + .1, d / 2 - .1)), rng.uniform(.07, .13))
        for t in (-1, 0, 1):
            bx, bz, top = t * w * .33, rng.uniform(-.25, .25), rng.uniform(2.2, 2.9)
            k.tube(0x6a5a48, [(bx, .5, bz), (bx + .04, top * .55, bz + .03), (bx - .03, top, bz)], .026, 6, 'paint')
            for i in range(9):
                a, y = rng.uniform(0, 6.3), top * (.5 + i * .055)
                e = np.array([bx + math.cos(a) * .5, y + .3, bz + math.sin(a) * .5])
                k.rod(0x6a5a48, (bx, y, bz), e, .012, 4, .005, 'paint')
                for _ in range(15):
                    leaf(e + [rng.gauss(0, .17), rng.gauss(0, .12), rng.gauss(0, .17)], rng.uniform(.05, .095))


def rope(k, pts, y=0, color=0x1f4f93, belt=.05):
    for i, (x, z) in enumerate(pts):
        with k.at(x, y, z):
            k.lathe(STEEL, [(.17, 0), (.17, .012), (.05, .04), (.024, .05), (.024, .9), (.034, .905), (.034, .97), (0, .975)], 12, 'metal')
        if i:
            (a, b) = pts[i - 1]
            yaw = -math.atan2(z - b, x - a)
            with k.at((x + a) / 2, y, (z + b) / 2, yaw):
                k.box(color, 0, .92, 0, math.hypot(x - a, z - b), belt, .006)


def kiosk(k, x, z, y=0, yaw=0, seed=3):
    """黑色 Information 資訊機，正面朝局部 -x（車站照片）。"""
    with k.at(x, y, z, yaw):
        k.box(0x16181c, 0, 1.18, 0, .56, 2.36, 3, .03)
        k.card(f'kiosk{seed}', lambda: X.city_night(1.7, 1.0, 230, seed), -.286, 1.42, .52, 1.7, 1.02, (-1, 0, 0), lit=1.5)
        def head():
            c = X.Card(2.7, .2, '#16181c', 180)
            c.ring('i', .04, .5, .36)
            c.text('Information', .1, .52, .55)
            c.text('観光・乗換案内', .96, .52, .42, '#c9ced6', 'r')
            return c.done()
        k.card('kioskhead', head, -.286, 2.17, 0, 2.7, .2, (-1, 0, 0), lit=.9)
        k.card('kiosktouch', lambda: X.screen(.8, 1.02, 150, '#f2f4f2', '#33506b', '#3d8b9b', 5), -.286, 1.42, -.92, .8, 1.02, (-1, 0, 0), lit=1.3)
        k.box(0x2b2e34, -.31, .82, -.92, .1, .04, .8)


def ticket_gate(k, count, accent, letter, step=1.05):
    """自動改札：不鏽鋼機身、黑色頂板與翼門、正面色板（GATE B 照片）。通道沿 x，正面朝 -x。"""
    def face():
        c = X.Card(.2, .5, accent, 420)
        c.rect('#17386f', 0, 0, 1, .36)
        c.text('←', .5, .19, .2, '#ffffff', 'c', font=X.JP, bold=.08)
        if letter:
            c.ring(letter, .5, .66, .2)
        return c.done()
    for i in range(count):
        with k.at(0, 0, (i - (count - 1) / 2) * step):
            k.box(0x24262a, 0, .05, 0, 1.62, .1, .17)
            body = [(-.84, .1), (.84, .1), (.86, .5), (.86, .82), (.72, .97), (-.72, .97), (-.86, .82), (-.86, .5)]
            k.prism(0xb9bdbf, body, .23, lambda u, v, t: (u, v, t - .115), 'metal')
            k.box(0x15171b, 0, .985, 0, 1.5, .035, .245, .012)
            for s in (-1, 1):
                k.box(0x8d9294, 0, .34, s * .117, 1.56, .008, .004)
                k.box(0x8d9294, 0, .7, s * .117, 1.6, .008, .004)
                k.card('gate' + letter + accent, face, s * .866, .62, 0, .2, .46, (s, 0, 0), lit=.85)
                k.box((.1, .45, 1), s * .6, 1.006, 0, .16, .008, .17, kind='lit', lit=1.4)
                k.box((.75, .95, 1), s * .6, 1.011, 0, .09, .006, .1, kind='lit', lit=1.6)
                k.box((1, .1, .08), s * .78, .93, 0, .05, .035, .15, kind='lit', lit=1.1)
                k.box(0x2a2d31, s * .3, 1.02, 0, .26, .05, .14, .012)
                flap = [(0, .66), (.33, .7), (.37, .74), (.37, .9), (.33, .94), (0, .95)]
                for sx in (-.28, .28):
                    k.prism(0x141519, flap, .03, lambda u, v, t, s=s, sx=sx: (sx + s * (t - .015), v, s * (.117 + u)))


def machine(k, color, body=0xb4b5b2):
    """券売機，正面朝 +x、寬 .92。"""
    lit = {'g': (.22, .62, .1), 'b': (.05, .2, .62), 'r': (.7, .05, .04)}[color]
    paint = {'g': 0x74b62c, 'b': 0x1f4fa3, 'r': 0xc22a22}[color]
    k.box(body, 0, .5, 0, .52, 1.0, .92, .02)
    k.prism(paint, [(-.26, 1.0), (.27, 1.0), (.05, 1.62), (-.26, 1.62)], .92, lambda u, v, t: (u, v, .46 - t))
    n = np.array([.62, .22]) / math.hypot(.62, .22)
    mid = np.array([.16, 1.31])
    k.card('vend' + color, lambda: X.screen(.56, .42, 170, '#dfeaf0', '#2c4a66', {'g': '#6aa52c', 'b': '#1f4fa3', 'r': '#c22a22'}[color], 9), mid[0] + n[0] * .006, mid[1] + n[1] * .006, .08, .56, .42, (n[0], n[1], 0), lit=1.5)
    k.box(0x24272b, .262, .86, 0, .03, .18, .62)
    k.box(lit, .28, .88, .18, .006, .035, .16, kind='lit', lit=1.6)
    k.box((1, .7, .15), .28, .88, -.14, .006, .035, .16, kind='lit', lit=1.2)
    k.box(0x8f8b81, .262, .5, 0, .008, .26, .7)


def railing(k, pts, y=0, h=1.0, gap=.13):
    """直格欄杆（綠色售票機旁）。"""
    for (x0, z0), (x1, z1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, z1 - z0)
        k.rod(STEEL, (x0, y + h, z0), (x1, y + h, z1), .022, 6)
        k.rod(STEEL, (x0, y + .1, z0), (x1, y + .1, z1), .014, 5)
        for i in range(int(L / gap) + 1):
            t = i * gap / L
            x, z = x0 + (x1 - x0) * t, z0 + (z1 - z0) * t
            k.rod(STEEL, (x, y + (0 if i % 8 == 0 else .1), z), (x, y + h, z), .017 if i % 8 == 0 else .008, 4)


def balustrade(k, a, b, y, h=1.05, posts=2.0):
    a, b = np.array([a[0], y, a[1]], float), np.array([b[0], y, b[1]], float)
    L = np.linalg.norm(b - a)
    k.poly(BLUE_GLASS, [a + [0, .06, 0], b + [0, .06, 0], b + [0, h - .04, 0], a + [0, h - .04, 0]], 'glass')
    k.rod(STEEL, a + [0, h, 0], b + [0, h, 0], .032, 7)
    for i in range(int(L / posts) + 1):
        p = a + (b - a) * min(1, i * posts / L)
        k.box(0xb9bdbe, p[0], y + h / 2, p[2], .04, h, .04, kind='metal', skip='tb')


# ---------- 到達大廳 ----------
def lobby(k):
    k.region = 'lobby'
    k.rect('floorL', (-18.8, 0, -2.975), 82.4, 22.15, (0, 1, 0), FL, 15)
    clay = lambda c, s, faces='nsew', dens=9: k.block('clay', c, s, CLAY, dens, faces)
    # -z 側牆：開口接 2F 連絡通路
    k.rect('clay', (13.2, 9.5, -14.05), 18.4, 19, (0, 0, 1), CLAY, 10)
    k.rect('clay', (0, 13.7, -14.05), 8, 10.6, (0, 0, 1), CLAY, 9)
    k.rect('clay', (-32, 14, -14.05), 56, 10, (0, 0, 1), CLAY, 6)
    k.rect('clay', (-4, 6.7, -14.45), .8, 3.4, (1, 0, 0), CLAY, 6)
    k.rect('clay', (4, 6.7, -14.45), .8, 3.4, (-1, 0, 0), CLAY, 6)
    # 2F 商店層：磚紅腰牆、玻璃欄杆與亮著燈的店面（左側縱深）
    for x0, x1 in ((-60, -16.3),):
        w, c = x1 - x0, (x0 + x1) / 2
        k.rect('clay', (c, 5.4, -9.6), w, 1.5, (0, 0, 1), CLAY, 8)
        k.rect('ribs', (c, 4.65, -11.8), w, 4.4, (0, -1, 0), RIB, 5)
        k.rect('panel', (c, 2.35, -13.6), w, 4.7, (0, 0, 1), PANEL, 5)
        k.rect('clay', (c, 6.15, -11.8), w, 4.4, (0, 1, 0), CLAY, 4)
        balustrade(k, (x0, -9.66), (x1, -9.66), 6.15)
        heads = ['お土産', 'DRUG', 'カフェ', '書店', 'SIM・Wi-Fi', '両替', 'FOOD']
        for i in range(9):
            x = x1 - 2.6 - i * 4.8
            tone = ['#f3efe4', '#b8322a', '#1d4e89', '#2f6f4a', '#e3a21a', '#22262d', '#8a4a2c'][i % 7]
            def sign(i=i, tone=tone):
                c = X.Card(4.3, .62, tone, 80)
                c.text(heads[i % 7], .5, .52, .55, '#1d1d1f' if i % 7 in (0, 4) else '#ffffff', 'c')
                return c.done()
            k.card(f'shop{i % 7}', sign, x, 3.75, -9.95, 4.3, .62, (0, 0, 1), lit=1.6, frame=.05)
            k.card(f'goods{i % 3}', lambda i=i: X.shelf(4.2, 2.6, 80, 6, 20 + i % 3), x, 1.6, -13.4, 4.3, 2.9, (0, 0, 1), lit=.9)
            k.box(0xd9d5cb, x + 2.4, 2.3, -11.8, .16, 4.6, 3.6, skip='tbn')
            k.box((1, .92, .78), x, 4.6, -11.4, 3.4, .03, .3, kind='lit', lit=4, skip='t')
            k.lamp(x, 4.4, -11.2, 60, .4)
            k.box(0xcfc8bb, x + (i % 2 - .5), .5, -10.8, 1.8, 1, .7, .02)
    # 3F 腰牆
    k.rect('clay', (-32, 9.6, -12.4), 56, 1.4, (0, 0, 1), CLAY, 6)
    k.rect('clay', (-32, 8.9, -13.2), 56, 1.6, (0, -1, 0), CLAY, 4)
    # +z 側：到達口與磚紅牆；往左是一層層的灰色樓板
    k.rect('clay', (15.6, 9.5, 8.1), 13.6, 19, (0, 0, -1), CLAY, 10)
    k.rect('clay', (6.9, 11.2, 8.1), 3.8, 15.6, (0, 0, -1), CLAY, 9)
    k.rect('clay', (-1.6, 9.5, 8.1), 13.2, 19, (0, 0, -1), CLAY, 9)
    k.rect('panel', (-34, 2.3, 8.1), 51.6, 4.6, (0, 0, -1), PANEL, 6)
    for y, h in ((4.6, 1.3), (9.4, 1.5), (14.2, 1.5)):
        k.rect('panel', (-34, y + h / 2, 7.6), 51.6, h, (0, 0, -1), PANEL, 6)
        k.rect('ribs', (-34, y, 10), 51.6, 4.8, (0, -1, 0), RIB, 4)
        k.rect('floorL', (-34, y + h - 1, 10), 51.6, 4.8, (0, 1, 0), FL, 4)
        balustrade(k, (-59.8, 7.55), (-8.2, 7.55), y + h, .6, 3)
        k.rect('panel', (-34, y + h + 1.7, 12.4), 51.6, 3.4, (0, 0, -1), PANEL, 5)
        for i in range(8):
            x = -11 - i * 6.2
            k.card(f'goods{i % 3}', None, x, y + h + 1.2, 12.3, 4.4, 2.5, (0, 0, -1), lit=.75)
            k.box((1, .9, .74), x, y + h + 3.1, 10.4, 4.6, .03, .22, kind='lit', lit=3.5, skip='t')
            if i % 2 == 0:
                k.lamp(x, y + h + 2.9, 10.2, 70, .5)
    k.rect('clay', (-34, 17.5, 7.6), 51.6, 3, (0, 0, -1), CLAY, 5)
    k.rect('clay', (-8.2, 9.5, 7.85), .5, 19, (-1, 0, 0), CLAY, 6)

    # 到達口：玻璃門與門後的明亮通道
    k.rect('floorL', (6.9, .004, 10), 3.8, 3.8, (0, 1, 0), FL, 8)
    k.rect('panel', (6.9, 1.7, 11.9), 3.8, 3.4, (0, 0, -1), PANEL, 7)
    for s in (-1, 1):
        k.rect('panel', (6.9 + s * 1.9, 1.7, 10), 3.8, 3.4, (-s, 0, 0), PANEL, 7)
    k.rect('ribs', (6.9, 3.4, 10), 3.8, 3.8, (0, -1, 0), RIB, 6)
    for x in (6, 7.8):
        k.box((1, .95, .84), x, 3.37, 10, .25, .03, 3, kind='lit', lit=5, skip='t')
    k.lamp(6.9, 3.2, 10, 90, .5)
    for i in range(5):
        k.box(0x3a3f45, 5.05 + i * .925, 1.7, 8.02, .07, 3.4, .14, kind='metal', skip='tb')
    for y in (.05, 2.35, 3.36):
        k.box(0x3a3f45, 6.9, y, 8.02, 3.8, .08, .12, kind='metal')
    for i in (0, 3):
        x = 5.05 + i * .925
        k.poly(BLUE_GLASS, [(x + .9, .1, 8.02), (x + .03, .1, 8.02), (x + .03, 2.3, 8.02), (x + .9, 2.3, 8.02)], 'glass')
    def arrive():
        c = X.Card(5.4, .84, X.NAVY, 130)
        c.text('国際線到着', .05, .36, .42)
        c.text('International Arrivals', .05, .76, .23, '#cfd6e6')
        c.rect('#f2c200', .8, .12, .16, .76, .06)
        c.text('出口', .88, .38, .4, '#1d1d1f', 'c')
        c.text('EXIT', .88, .72, .22, '#1d1d1f', 'c')
        return c.done()
    k.card('arrive', arrive, 6.9, 3.95, 7.9, 5.4, .84, (0, 0, -1), lit=1.2, frame=.05)

    # 大柱
    for x, z, w, d in ((-4.6, 5.4, 4.4, 4.4), (18.8, 5.8, 4, 4), (-26, 5, 5, 5), (-40, 5, 5, 5)):
        clay((x, 9.5, z), (w, 19, d), dens=11 if x > -10 else 6)
        for s in (-1, 1):
            k.box(0x8b8983, x + s * w / 2, .06, z, .03, .12, d + .04)
            k.box(0x8b8983, x, .06, z + s * d / 2, w + .04, .12, .03)
    def toilet():
        c = X.Card(1.05, 1.5, X.NAVY, 150)
        c.text('←', .3, .24, .22, font=X.JP, bold=.08)
        c.text('B1F', .3, .44, .11, align='c')
        for i, col in enumerate(('#ffffff', '#ffffff')):
            x = .6 + i * .2
            c.d.ellipse((x * c.im.width - 13, .13 * c.im.height, x * c.im.width + 13, .13 * c.im.height + 26), fill=col)
            c.rect(col, x - .055, .22, .11, .2, .015)
        c.text('お手洗', .5, .66, .15, align='c')
        c.text('Toilets', .5, .84, .1, '#cfd6e6', 'c')
        return c.done()
    k.card('toilet', toilet, -2.38, 2.05, 5.2, 1.05, 1.5, (1, 0, 0), lit=.8, frame=.03)
    k.card('toilet', toilet, -4.9, 2.05, 3.18, 1.05, 1.5, (0, 0, -1), lit=.8, frame=.03)
    k.card('bay', lambda: X.scenery(3, 2.2, 90, 4, ('#a9cfe4', '#e8efe6'), ('#7fa7a0', '#4d8578', '#2d6a86'), 'KANSAI', 'Bay area walk', '#1c3550'), -2.38, 9.4, 5.4, 3, 2.2, (1, 0, 0), lit=0, frame=.04)

    # 跨越大廳的磚紅空橋
    for x, y in ((-15, 8.2), (-15, 12.6), (-33, 8.2), (-33, 12.6), (-48, 10)):
        clay((x, y, -3), (4, 1.3, 22), 'ewb', 8)
        k.rect('floorL', (x, y + .65, -3), 4, 22, (0, 1, 0), FL, 4)
        for s in (-1, 1):
            balustrade(k, (x + s * 1.94, -13.9), (x + s * 1.94, 7.6), y + .65)
        for z in range(-12, 8, 4):
            k.downlight(x + (1 if z % 8 else -1), y - .65, z, 0, .11, 4)
        k.lamp(x, y - .8, -7, 60, .3)
        k.lamp(x, y - .8, 1, 60, .3)
    def cloth(i):
        return X.scenery(1.9, 3.6, 75, 12 + i, *(((('#f7d9a8', '#ee9a77')), ('#c96f5c', '#8a4460', '#3f2f56')) if i else ((('#bfe0ee', '#f4efe0')), ('#7fb0a4', '#4f8577', '#2c5f66'))), title='KANSAI', sub='WINTER 2027')
    for i, (x, y) in enumerate(((-12.94, 11), (-30.94, 11))):
        for z in (-6.5,):
            k.card(f'cloth{i}', lambda i=i: cloth(i), x, y - .3, z, 1.9, 3.6, (1, 0, 0), lit=0)

    # 天花板：深灰細條板、橢圓天窗、白色鋼桁架
    k.rect('ribs', (-18.8, 19, -3), 82.4, 22.2, (0, -1, 0), RIB, 5)
    white = 0xe2e3e0
    for b in range(9):
        x = 17.9 - b * 9
        if x < -58:
            break
        for j in range(5):
            cx, r, half = x + (j - 2) * 1.32, .5, 4.6
            pts = [(cx + r * math.cos(t), 18.93, -3.6 + half + r * math.sin(t)) for t in np.linspace(0, math.pi, 7)] + \
                  [(cx + r * math.cos(t), 18.93, -3.6 - half + r * math.sin(t)) for t in np.linspace(math.pi, 2 * math.pi, 7)]
            k.poly(np.array([.035, .055, .1]), pts, 'lit', lit=1)
            k.tube(white, [np.array(p) + (0, -.03, 0) for p in pts + pts[:1]], .055, 4, 'paint')
            for z in np.arange(-8, 1.2, .77):
                k.box(white, cx, 18.86, z, .98, .1, .05, skip='t')
        tx = x + 4.5
        for z0 in ():
            pass
        for dy, dx in ((18.75, -.55), (18.75, .55), (17.1, 0)):
            k.rod(white, (tx + dx, dy, -14), (tx + dx, dy, 7.6), .075 if dy > 18 else .1, 7, kind='paint')
        for i, z in enumerate(np.arange(-14, 7.5, 2.4)):
            for dx in (-.55, .55):
                k.rod(white, (tx, 17.1, z + 1.2), (tx + dx, 18.75, z), .042, 5, kind='paint')
                k.rod(white, (tx, 17.1, z + 1.2), (tx + dx, 18.75, z + 2.4), .042, 5, kind='paint')
        if b < 7:
            for z in (-9.2, -4.4, .4, 5.2):
                k.rod(white, (tx, 17.1, z), (tx - 4.5, 18.7, z), .04, 5, kind='paint')
                k.rod(white, (tx - 9, 17.1, z), (tx - 4.5, 18.7, z), .04, 5, kind='paint')
                k.rod(white, (tx, 17.1, z), (tx - 9, 17.1, z), .055, 5, kind='paint')
        k.lamp(x, 16.8, -7, 560, .5)
        k.lamp(x, 16.8, 2, 560, .5)
        k.lamp(x + 2, 15.5, -3, 260, .6, n=(0, 1, 0))

    # 照片右上的斜向大樓梯：磚紅箱體、底面一排燈
    x0, y0, x1, y1, t, zf, zb = 5.2, 10, 22.4, 18.6, 1.5, -10.6, -14.05
    def slope(tile, pts, w):
        L = math.dist(pts[0], pts[1])
        k.quad(tile, pts, [(0, 0), (L / 4, 0), (L / 4, w / 2.4), (0, w / 2.4)], 10)
    slope('clay', [(x0, y0 - t, zf), (x1, y1 - t, zf), (x1, y1 + .5, zf), (x0, y0 + .5, zf)], 2)
    slope('clay', [(x1, y1 - t, zf), (x0, y0 - t, zf), (x0, y0 - t, zb), (x1, y1 - t, zb)], 3.45)
    clay(((x0 - 4) / 2, y0 - .5, (zf + zb) / 2), (x0 + 4, 2, zf - zb), 'sbw', 9)
    k.rect('clay', ((x0 - 4) / 2, y0 + .5, (zf + zb) / 2), x0 + 4, zf - zb, (0, 1, 0), CLAY, 4)
    balustrade(k, (-4, zf - .06), (x0, zf - .06), y0 + .5)
    m = (y1 - y0) / (x1 - x0)
    k.poly(BLUE_GLASS, [(x0, y0 + .55, zf - .06), (x1, y1 + .55, zf - .06), (x1, y1 + 1.45, zf - .06), (x0, y0 + 1.45, zf - .06)], 'glass')
    k.rod(STEEL, (x0, y0 + 1.52, zf - .06), (x1, y1 + 1.52, zf - .06), .035, 7)
    for i in range(8):
        x = x0 + 1.2 + i * 2.1
        y = y0 - t + (x - x0) * m
        ring = [(x + .15 * math.cos(a), y - .02 + .15 * math.cos(a) * m, -12.3 - .15 * math.sin(a)) for a in np.arange(12) * math.pi / 6]
        k.poly(WARM, ring[::-1], 'lit', lit=6)
        k.lamp(x, y - .15, -12.3, 55, .15)

    # 大幅燈箱與指標
    k.card('garden', lambda: X.blossom(7.6, 3.1, 105, 2, '季のかおり', 'Kansai seasonal garden'), 14.6, 8.1, -13.95, 7.6, 3.1, (0, 0, 1), lit=1.0, frame=.06)
    for x in (12, 14.6, 17.2):
        k.lamp(x, 7.9, -13, 26, .3, (1, .8, .72), (0, 0, 1))
    def rail_sign():
        c = X.Card(4.9, .82, X.NAVY, 150)
        c.text('↗', .055, .5, .66, font=X.JP, bold=.07, align='c')
        c.rect('#f2c200', .11, .16, .075, .68, .1)
        c.text('2F', .1475, .5, .42, '#1d1d1f', 'c')
        c.text('鉄道', .21, .37, .46)
        c.text('Railways  JR / NANKAI', .21, .78, .23, '#cfd6e6')
        c.text('バス・タクシー 1F', .96, .37, .3, '#ffffff', 'r')
        c.text('Bus / Taxi', .96, .77, .23, '#cfd6e6', 'r')
        return c.done()
    k.card('railsign', rail_sign, 9.4, 4.25, -3.2, 4.9, .82, (0, 0, 1), lit=1.15, frame=.05)
    def back_sign():
        c = X.Card(4.9, .82, X.NAVY, 100)
        c.text('↑', .055, .5, .66, font=X.JP, bold=.07, align='c')
        c.text('国際線到着', .12, .37, .42)
        c.text('International Arrivals', .12, .78, .23, '#cfd6e6')
        return c.done()
    k.card('backsign', back_sign, 9.4, 4.25, -3.32, 4.9, .82, (0, 0, -1), lit=1.15)
    for s in (-1, 1):
        k.rod(0x9a9d9f, (9.4 + s * 1.9, 4.66, -3.26), (9.4 + s * 1.9, 19, -3.26), .018, 5)
    def up_sign():
        c = X.Card(3.4, .74, X.NAVY, 160)
        c.rect('#f2c200', .03, .14, .13, .72, .1)
        c.text('2F', .095, .5, .5, '#1d1d1f', 'c')
        c.text('↖', .235, .5, .72, font=X.JP, bold=.07, align='c')
        c.text('鉄道 Railways', .33, .35, .38)
        c.text('JR・南海', .33, .75, .28, '#cfd6e6')
        return c.done()
    k.card('upsign', up_sign, 16.6, 3.3, -13.95, 3.4, .74, (0, 0, 1), lit=1.2, frame=.04)

    # 導盲帶
    pave(k, -19, -3.4, 82, .3)
    pave(k, 7, 2.4, .3, 11.2)
    pave(k, 16.6, -6.9, .3, 6.7)
    pave(k, 15.6, -10.15, 1.7, .3)

    lawson(k)
    clay((-11, 2.4, -9.5), (10.6, 4.8, .3), 's', 9)
    clay((-10.95, 5.5, -9.42), (13.9, 1.4, .3), 's', 9)
    k.rect('clay', (-5.7, 2.4, -11.5), 4, 4.8, (1, 0, 0), CLAY, 6)
    k.card('toilet', toilet, -8.2, 2.05, -9.3, 1.05, 1.5, (0, 0, 1), lit=.8, frame=.03)
    k.card('poster1', lambda: X.scenery(1.4, 2, 110, 21, title='冬の関西', sub='Winter in Kansai'), -10.6, 1.75, -9.31, 1.4, 2, (0, 0, 1), lit=1, frame=.04)
    k.card('poster2', lambda: X.scenery(1.4, 2, 110, 22, ('#2a3f6e', '#c46f6a'), ('#3a4a73', '#28345a', '#151d38'), '夜景', 'Osaka at night'), -12.6, 1.75, -9.31, 1.4, 2, (0, 0, 1), lit=1, frame=.04)

    for x, z in ((-9, .2), (19.2, -5.6), (-21, -7), (-30, -1)):
        air_tower(k, x, z)
    for x, z in ((-10.6, 3), (2.2, -5.4), (16.2, 1.4), (-24, 1), (-38, 0)):
        lamp_post(k, x, z)
    carts(k, -9.7, -5.7, 9, step=.3)
    carts(k, -1, 5, 7, step=.3)
    bench(k, 12.15, 4.95, 6, math.pi)
    bench(k, -9, 5, 4, math.pi)
    for x in (-15.6, 21.6):
        rope(k, [(x, z) for z in range(-8, 7, 2)])
    for i, x in enumerate((-10.6, -.6)):
        with k.at(x, 0, 2.7):
            k.box(0x17191d, 0, 1.05, 0, .78, 2.1, .12, .02)
            for s in (-1, 1):
                k.card(f'pillar{i}', lambda i=i: X.scenery(.68, 1.74, 170, 30 + i, *((('#dfeef2', '#f6e3c5'), ('#d99a7a', '#a55d58', '#5b3550')) if i else ()), title='ようこそ', sub='Welcome to Kansai', ink='#22303c' if i else '#ffffff'), 0, 1.15, s * .063, .68, 1.74, (0, 0, s), lit=1.7)
    for i, (x, z) in enumerate(((6.9, -5.7), (11, -5.7), (6.9, -7.7), (11, -7.7))):
        stall(k, x, z, i + 1)
    for i, (x, z) in enumerate(((4.4, -5), (-4.6, -8.2), (-12.6, -7.9), (-20, -6), (-25, -6))):
        banner(k, x, z, i % 2)
    planter(k, 20.2, -9)
    kiosk(k, 17.2, 3.4, seed=3)
    def info():
        c = X.Card(2.6, .5, X.NAVY, 150)
        c.ring('i', .12, .5, .34)
        c.text('案内 Information', .22, .53, .5, maxw=.74)
        return c.done()
    k.card('info', info, 16.88, 2.67, 3.4, 2.6, .5, (-1, 0, 0), lit=1.15, frame=.04)
    k.rod(0x9a9d9f, (16.92, 2.92, 3.4), (17.2, 2.4, 3.4), .02, 5)

    def flights():
        c = X.Card(3.7, 1.75, '#0b0e14', 150)
        c.text('到着  Arrivals', .04, .1, .1, '#f2c200')
        c.text('国際線', .96, .1, .085, '#cfd6e6', 'r')
        c.rect('#2b3240', 0, .19, 1, .012)
        for i, (t, s) in enumerate((('17:55', '到着'), ('18:05', '到着'), ('18:20', '到着'), ('18:35', '予定'), ('18:50', '予定'))):
            y = .29 + i * .148
            c.text(t, .05, y, .1)
            c.rect('#39445a', .25, y - .035, .16, .07)
            c.rect('#39445a', .45, y - .035, .22 + i % 2 * .06, .07)
            c.text(s, .95, y, .095, '#6fe08b' if s == '到着' else '#f2c200', 'r')
        return c.done()
    k.card('flights', flights, -4.6, 5, 3.12, 3.7, 1.75, (0, 0, -1), lit=1.5, frame=.07)
    for z, i in ((-1.5, 0), (3.6, 1)):
        x = 22.05
        k.card(f'poster{i + 1}', None, x, 2.4, z, 1.4, 2, (-1, 0, 0), lit=1, frame=.04)
    far_hall(k, clay)
    # 兩端的玻璃立面與外面的夜色
    for x in (-59.9, 22.4):
        s = -1 if x > 0 else 1
        k.poly((.012, .018, .035), [(x - s * .3, 0, -14.05 * s), (x - s * .3, 0, 8.1 * s), (x - s * .3, 19, 8.1 * s), (x - s * .3, 19, -14.05 * s)][:: 1 if s < 0 else -1], 'lit', two=True, lit=1)
        for z in np.arange(-14, 8.2, 1.85):
            k.box(0xc8cbcb, x, 9.5, z, .14, 19, .07, skip='tb')
        for y in range(1, 19, 2):
            k.box(0xc8cbcb, x, y, -3, .1, .06, 22)
        rng = random.Random(3)
        for _ in range(60):
            k.box((1, rng.uniform(.6, .9), rng.uniform(.3, .7)), x - s * .25, rng.uniform(1, 7), rng.uniform(-13, 7), .01, .08, rng.uniform(.08, .5), kind='lit', lit=rng.uniform(.6, 2.2))


def far_hall(k, clay):
    """大廳往左的縱深：玻璃電梯塔、一路排過去的指標、旗子、行李推車和燈箱（2025 年照片）。都在圍欄外。"""
    # 玻璃電梯塔
    with k.at(-17.6, 0, 5.4):
        for x in (-1.3, 1.3):
            for z in (-1.3, 1.3):
                k.box(0x2a2e32, x, 8.5, z, .16, 17, .16, skip='tb')
        for y in np.arange(.1, 17.2, 2.1):
            for s in (-1, 1):
                k.box(0x33383c, 0, y, s * 1.3, 2.6, .12, .12)
                k.box(0x33383c, s * 1.3, y, 0, .12, .12, 2.6)
        for a, b in (((1.3, 1.3), (1.3, -1.3)), ((1.3, -1.3), (-1.3, -1.3)), ((-1.3, -1.3), (-1.3, 1.3))):
            k.poly(BLUE_GLASS, [(a[0], 0, a[1]), (b[0], 0, b[1]), (b[0], 17, b[1]), (a[0], 17, a[1])], 'glass')
        k.box(0xcfd2d2, 0, 6.6, 0, 2.2, 2.5, 2.2, .03)
        k.box((1, .93, .8), 1.12, 6.7, 0, .02, 1.7, 1.5, kind='lit', lit=1.7)
        for s in (-.9, .9):
            k.rod(0x7b8084, (-.9, 0, s), (-.9, 17, s), .05, 6)
    # 橫跨走道的指標：越遠越小，讀得出縱深
    def way(t, sub, mark):
        def draw():
            c = X.Card(4.6, .8, X.NAVY, 100)
            c.rect('#f2c200', .02, .14, .11, .72, .1)
            c.text(mark, .075, .5, .5, '#1d1d1f', 'c')
            c.text(t, .17, .36, .42, maxw=.78)
            c.text(sub, .17, .77, .25, '#cfd6e6', maxw=.78)
            return c.done()
        return draw
    for i, (x, z, t) in enumerate(((-12.6, -4.4, ('お手洗・エレベーター', 'Toilets / Elevators', '1F')), (-23, -4.4, ('バス・タクシー', 'Bus / Taxi', '1F')), (-36, -4.4, ('国際線到着 北', 'Int\'l Arrivals North', '1F')))):
        k.box(0x15182a, x - .05, 4.3, z, .08, .86, 4.66)
        k.card(f'way{i}', way(*t), x, 4.3, z, 4.6, .8, (1, 0, 0), lit=1.15)
        for s in (-1, 1):
            k.rod(0x9a9d9f, (x - .05, 4.7, z + s * 1.8), (x - .05, 8, z + s * 1.8), .02, 5)
    for i, (x, z) in enumerate(((-18.6, -7.9), (-24, 2.6), (-31.5, -7.9), (-35.5, 2.6), (-43, -7.9))):
        with k.at(x, 0, z):
            k.box(0x17191d, 0, 1.15, 0, .14, 2.3, .9, .02)
            k.card(f'pillar{i % 2}', None, .075, 1.25, 0, .72, 1.84, (1, 0, 0), lit=1.7)
    for i, (x, z) in enumerate(((-17.4, -1.2), (-22.4, -1.2), (-28, -1.2), (-34, -1.2), (-40, -6.4))):
        with k.at(x, 0, z, math.pi / 2):
            banner(k, 0, 0, i % 2)
    carts(k, -21, 6.4, 8, step=.3)
    carts(k, -31, 6.4, 8, step=.3)
    bench(k, -28.5, -8.4, 5)
    bench(k, -39.5, -8.4, 5)
    for x in (-46, -52):
        lamp_post(k, x, 1)
    # 盡頭：亮著燈的櫃台
    for i in range(3):
        z = -9.5 + i * 6.4
        k.box((1, .9, .72), -58.9, 3.3, z, .1, .5, 5, kind='lit', lit=2.6)
        k.box(0xd6d2c8, -58.6, .55, z, .8, 1.1, 4.6)
        k.lamp(-57.5, 3.2, z, 60, .5)


def lawson(k):
    """2F 平台下方的便利商店：真的有店內空間。"""
    z0, zb, x0, x1 = -9.42, -13.6, -5.7, 4.9
    w, c = x1 - x0, (x0 + x1) / 2
    k.rect('floorL', (c, .012, (z0 + zb) / 2), w, z0 - zb, (0, 1, 0), FL, 10)
    k.rect('panel', (c, 1.5, zb), w, 3, (0, 0, 1), PANEL, 6)
    k.box(0xf2f1ec, c, 2.98, (z0 + zb) / 2, w, .06, z0 - zb, skip='t')
    for x in np.arange(x0 + 1, x1, 1.6):
        k.box((1, .97, .9), x, 2.93, (z0 + zb) / 2, .22, .03, 3.4, kind='lit', lit=6, skip='t')
        k.lamp(x, 2.85, (z0 + zb) / 2, 34, .3, (1, .95, .86))
    k.card('cstore', lambda: X.shelf(6, 2.3, 110, 6, 41), -2.4, 1.3, zb + .03, 6.4, 2.4, (0, 0, 1), lit=0, tint=0xffffff)
    k.card('cstore2', lambda: X.shelf(3.6, 2.3, 100, 5, 42, '#dfe6e8', ['#d6453a', '#f0b429', '#3d8fd1', '#4a9a58', '#ffffff', '#e889a0']), 2.9, 1.3, zb + .03, 3.7, 2.4, (0, 0, 1), lit=1.4)
    for x in (-3.4, -.9, 1.6):
        k.box(0xe6e3dc, x, .75, -11.9, 1.7, 1.5, .5, skip='b')
        for s in (-1, 1):
            k.card('gondola', lambda: X.shelf(1.7, 1.4, 120, 4, 43), x, .8, -11.9 + s * .256, 1.66, 1.36, (0, 0, s), lit=0)
    k.box(0xf0eee8, 3.7, .5, -10.3, 1.9, 1, .7, .02)
    k.box(0x2b2f36, 3.4, 1.16, -10.3, .4, .3, .1)
    k.box(0x2b2f36, 4.1, 1.16, -10.3, .4, .3, .1)
    # 店面：玻璃、鋁框、藍色燈箱
    for x in (x0, -3.9, -2.1, -.4, 1.3, 3.1, x1):
        k.box(0xd2d5d6, x, 1.45, z0, .07, 2.9, .1, kind='metal', skip='tb')
    for y in (.05, 2.35, 2.9):
        k.box(0xd2d5d6, c, y, z0, w, .07, .09, kind='metal')
    for a, b in ((x0, -2.1), (1.3, x1)):
        k.poly(BLUE_GLASS, [(a, .1, z0), (b, .1, z0), (b, 2.9, z0), (a, 2.9, z0)], 'glass')
    k.box(0x1f6fc0, c, 3.42, z0 - .3, w + .1, .96, .7, .02)
    def head():
        im = X.Card(w, .86, '#1668bd', 105)
        im.rect('#ffffff', 0, .8, 1, .05)
        im.text('LAWSON', .5, .42, .62, '#ffffff', 'c', font=X.EN)
        return im.done()
    k.card('lawson', head, c, 3.42, z0 + .06, w, .86, (0, 0, 1), lit=1.9)
    k.lamp(c, 3.4, z0 + .6, 40, .5, (.45, .7, 1), (0, 0, 1))
    k.card('gondola', None, 4.3, .72, z0 + .02, 1, 1.3, (0, 0, 1), lit=.9)


def escalator(k):
    k.region = 'lobby'
    run, m = FOOT - TOP, F2 / (FOOT - TOP)
    ang = math.atan2(F2, run)
    zs = (-9.24, -11.22, -13.25)
    y = lambda x: F2 if x <= TOP else 0 if x >= FOOT else F2 * (FOOT - x) / run
    # 踏階
    for zc in (-10.2, -12.25):
        for i in range(27):
            a = TOP + i * run / 27
            b, ya = a + run / 27, y(a + run / 54)
            k.box(0x4b4f53, (a + b) / 2, ya - .11, zc, run / 27, .2, 1.36, skip='bwns')
            k.box(0xd8b021, b - .012, ya - .005, zc, .03, .012, 1.36, skip='b')
            for s in (-1, 1):
                k.box(0xd8b021, (a + b) / 2, ya - .005, zc + s * .67, run / 27, .012, .03, skip='b')
            for g in range(8):
                k.box(0x2a2d30, (a + b) / 2 - .02, ya - .008, zc - .56 + g * .16, run / 27 - .06, .012, .05, skip='b')
        for x, yy, s in ((TOP, F2, -1), (FOOT, 0, 1)):
            k.box(0xa9adaf, x + s * .75, yy + .008, zc, 1.5, .016, 1.4, kind='metal', skip='b')
            for g in range(14):
                k.box(0x7f8486, x + s * .8, yy + .018, zc - .62 + g * .095, 1.2, .006, .02)
    # 側裙、玻璃、扶手
    for z in zs:
        k.poly(BLUE_GLASS, [(TOP - .55, F2 + .2, z), (TOP, F2 + .2, z), (TOP, F2 + .98, z), (TOP - .55, F2 + .98, z)], 'glass')
        k.poly(BLUE_GLASS, [(TOP, F2 + .2, z), (FOOT, .2, z), (FOOT, .98, z), (TOP, F2 + .98, z)], 'glass')
        k.poly(BLUE_GLASS, [(FOOT, .2, z), (FOOT + .55, .2, z), (FOOT + .55, .98, z), (FOOT, .98, z)], 'glass')
        for w, h, o, c in ((.3, .1, .16, 0xb2b7b9), (.1, .035, .985, 0xdfe3e4)):
            for (ax, ay), (bx, by) in (((TOP - .6, F2), (TOP, F2)), ((TOP, F2), (FOOT, 0)), ((FOOT, 0), (FOOT + .6, 0))):
                t = math.atan2(by - ay, bx - ax)
                k.box(c, (ax + bx) / 2, (ay + by) / 2 + o, z, math.hypot(bx - ax, by - ay) + .02, h, w, kind='metal', tilt=t)
        k.box((1, .97, .9), (TOP + FOOT) / 2, F2 / 2 + .962, z, math.hypot(run, F2), .012, .05, kind='lit', tilt=-ang, lit=2.4)
        end = lambda x, yy, s: [(x + s * (.55 + .36 * math.sin(t)), yy + .72 + .33 * math.cos(t), z) for t in np.linspace(0, math.pi, 10)]
        k.tube(0x131417, end(TOP, F2, -1)[::-1] + [(TOP, F2 + 1.05, z), (FOOT, 1.05, z)] + end(FOOT, 0, 1), .045, 8, 'paint')
    # 靠大廳的磚紅側板，下方留空（照片右側）
    d, zf = 1.15, -9.12
    L = math.hypot(run, F2)
    low = FOOT - d / m
    k.quad('clay', [(TOP, F2 - d, zf), (low, 0, zf), (FOOT, .1, zf), (TOP, F2 + .1, zf)], [(0, 0), (low / 4 - 1.25, 0), (L / 4, d / 2.4), (0, d / 2.4)], 12)
    k.quad('clay', [(low, 0, zf), (TOP, F2 - d, zf), (TOP, F2 - d, -14), (low, 0, -14)], [(0, 0), (L / 4, 0), (L / 4, 2), (0, 2)], 8)
    k.box(0x3a3d41, (TOP + low) / 2 - .5, .5, -10.4, 1.6, 1, .05)
    def no_carts():
        c = X.Card(.62, 1.5, '#ead2c0', 190)
        c.d.ellipse((.22 * c.im.width, .08 * c.im.height, .78 * c.im.width, .08 * c.im.height + .56 * c.im.width), outline='#c8372b', width=14)
        c.d.line((.31 * c.im.width, .27 * c.im.height, .69 * c.im.width, .12 * c.im.height), fill='#c8372b', width=14)
        c.text('NO CARTS', .5, .44, .075, '#6a2a1c', 'c', .86)
        c.text('カートは', .5, .58, .07, '#6a2a1c', 'c')
        c.text('ご遠慮ください', .5, .67, .07, '#6a2a1c', 'c', .86)
        return c.done()
    for s in (-1, 1):
        k.card('nocarts', no_carts, FOOT + .9 + s * .03, .95, -11.2, .5, 1.5, (s, 0, 0), lit=0)
    k.box(0x8f9497, FOOT + .9, .95, -11.2, .05, 1.54, .54)
    k.box(0x8f9497, FOOT + .9, .02, -11.2, .4, .04, .56)
    # 2F 平台
    k.rect('floorL', (.5, F2, -11.6), 9, 4.9, (0, 1, 0), FL, 14)
    k.rect('clay', (.5, 4.4, -9.14), 9, 1.2, (0, 0, 1), CLAY, 12)
    k.rect('ribs', (.5, 3.9, -9.6), 9, 1, (0, -1, 0), RIB, 5)
    k.rect('clay', (-4, F2 + 2, -11.6), 5, 4, (1, 0, 0), CLAY, 9)
    balustrade(k, (-4, -9.2), (TOP - .1, -9.2), F2)
    pave(k, 2.4, -10.15, 5, .3, F2)
    for x in (-2, 1, 4):
        k.downlight(x, 8.5, -12.2, 45, .13)


# ---------- 2F 連絡通路 ----------
def bridge(k):
    k.region = 'station'
    k.rect('floorS', (0, F2, -22.03), 8, 15.96, (0, 1, 0), FS, 13)
    k.rect('ribs', (0, 8.4, -22.2), 8.1, 15.6, (0, -1, 0), RIB, 9)
    pave(k, 0, -20.2, .3, 19.6, F2)
    for s in (-1, 1):
        k.box(0x9a9d9e, s * 3.93, F2 + .22, -22, .2, .44, 16, skip='b')
        k.box(0x9a9d9e, s * 3.93, F2 + 3.2, -22, .2, .4, 16, skip='t')
        k.poly((.5, .62, .7), [(s * 3.96, F2 + .44, -14), (s * 3.96, F2 + .44, -30), (s * 3.96, F2 + 3, -30), (s * 3.96, F2 + 3, -14)], 'glass')
        for z in np.arange(-14.5, -30, -1.9):
            k.box(0xc6c9ca, s * 3.93, F2 + 1.7, z, .1, 2.6, .07, kind='metal', skip='tb')
        k.rod(STEEL, (s * 3.8, F2 + .95, -14.1), (s * 3.8, F2 + .95, -29.9), .03, 8)
        for z in np.arange(-15, -30, -3.8):
            k.rod(STEEL, (s * 3.8, F2 + .95, z), (s * 3.9, F2 + .85, z), .012, 4)
        # 玻璃外：遠處的燈火
        k.poly((.01, .016, .032), [(s * 9, 2, -14.3), (s * 9, 2, -29.9), (s * 9, 12, -29.9), (s * 9, 12, -14.3)], 'lit', two=True, lit=1)
        rng = random.Random(7 + s)
        for _ in range(90):
            k.box((1, rng.uniform(.55, .9), rng.uniform(.25, .75)), s * 8.95, rng.uniform(4.6, 6.6), rng.uniform(-29.4, -15), .01, .05, rng.uniform(.05, .3), kind='lit', lit=rng.uniform(.5, 2))
        for z in np.arange(-15.4, -30, -2.4):
            k.downlight(s * 2, 8.38, z, 42, .13, 5)
    def over():
        c = X.Card(6.4, .86, X.NAVY, 140)
        c.text('↑', .04, .5, .7, font=X.JP, bold=.07, align='c')
        c.text('鉄道のりば', .09, .36, .44)
        c.text('Railways  JR / NANKAI', .09, .78, .24, '#cfd6e6')
        c.text('ホテル・エアロプラザ', .97, .35, .28, align='r')
        c.text('第2ターミナル T2', .97, .75, .26, '#cfd6e6', 'r')
        return c.done()
    k.card('over', over, 0, F2 + 2.85, -14.5, 6.4, .8, (0, 0, 1), lit=1.2, frame=.05)
    for i, z in enumerate((-19, -25.6)):
        for s in (-1, 1):
            k.card(f'poster{(i + (s > 0)) % 2 + 1}', None, s * 3.86, F2 + 1.72, z, 1.25, 1.8, (-s, 0, 0), lit=1.1, frame=.04)


# ---------- 關西空港站 ----------
def station(k):
    k.region = 'station'
    k.warmth = (1, .94, .86)
    H = 6.6
    top = F2 + H
    k.rect('floorS', (1.8, F2, -46.9), 28, 33.8, (0, 1, 0), FS, 14)
    for x in (-5.5, 3.4):
        k.rect('floorS', (x, F2 + .006, -46.6), 1.35, 32.8, (0, 1, 0), FS, 12)   # 深色帶在 build.py 上色
    pave(k, 0, -46, .3, 32, F2)
    for z in (-53.2, -39.4):
        pave(k, 2.9, z, 5.6, .3, F2)
    pave(k, -4.9, -47, 9.5, .3, F2)      # 橫過深色帶、通往售票處
    # 天花：深灰平板＋淺色邊框＋折面天窗
    k.rect('flat', (-9.4, top, -46.9), 5.8, 33.8, (0, -1, 0), FLAT, 10)
    k.rect('flat', (9.3, top, -46.9), 12.6, 33.8, (0, -1, 0), FLAT, 9)
    cx, hw, z0, z1 = -1.8, 4.4, -31.2, -62.8
    edge = 0xb7b7b2
    k.box(edge, cx - hw - .15, top - .04, -46.9, .75, .1, 33.8, skip='t')
    k.box(edge, cx + hw + .15, top - .04, -46.9, .75, .1, 33.8, skip='t')
    for z in ((-30 + z0) / 2, (-63.8 + z1) / 2):
        k.box(edge, cx, top - .04, z, 2 * hw, .1, 1.25, skip='t')
    apex, a0, a1, zm, bulge = top + 3.2, z0 - 3.2, z1 + 3.2, (z0 + z1) / 2, 1.35
    vault = 0xd5d9da
    for s in (-1, 1):
        # 主折面切成多段，頂點色才有明暗漸層
        n = 16
        for i in range(n):
            za, zb = z0 + (z1 - z0) * i / n, z0 + (z1 - z0) * (i + 1) / n
            def inner(z):
                t = 1 - abs(z - zm) / (abs(a0 - a1) / 2)
                t = max(0, t)
                return np.array([cx + s * (.04 + bulge * t), apex - 1.0 * t, min(a0, max(a1, z))])
            A, B, C, D = np.array([cx + s * hw, top, za]), np.array([cx + s * hw, top, zb]), inner(zb), inner(za)
            for f0, f1 in ((0, .34), (.34, .7), (.7, 1)):
                q = [A + (D - A) * f0, B + (C - B) * f0, B + (C - B) * f1, A + (D - A) * f1]
                k.poly(vault, q if s < 0 else q[::-1])
            if i % 2 == 0:
                k.rod(0x83898c, A + (0, -.004, 0), D + (0, -.004, 0), .008, 3, kind='paint')
            # 天窗：夜空玻璃與人字肋
            g = [C, D, (cx, apex, D[2]), (cx, apex, C[2])]
            k.poly((.03, .05, .1), g, 'lit', two=True, lit=1)
        for i in range(1, 46):
            z = a0 + (a1 - a0) * i / 46
            t = 1 - abs(z - zm) / (abs(a0 - a1) / 2)
            k.rod(0xf0f2f2, (cx, apex - .08, z), (cx + s * (.04 + bulge * t), apex - 1.0 * t - .06, z - s * 0 + .28), .04, 5, kind='paint')
    for z, a in ((z0, a0), (z1, a1)):
        p = [(cx - hw, top, z), (cx + hw, top, z), (cx, apex, a)]
        k.poly(vault, p[::-1] if z == z0 else p)
    k.rod(0xe6e9e9, (cx, apex - .1, a0), (cx, apex - .1, a1), .1, 8, kind='paint')
    # 折面由下往上打亮
    for z in np.arange(-35, -61, -3.0):
        k.lamp(cx, top - 3.4, z, 34, 1.6, (.94, .96, 1), (0, 1, 0))
    for x in (-10.8, -8, 4.5, 8.8, 12, 15):
        for i, z in enumerate(np.arange(-32.2, -63, -2.9)):
            k.downlight(x, top - .002, z, 95 if x < 6 and i % 2 == 0 else 0, .19, 7)

    soffit(k, top)
    gate_hall(k, top)
    offices(k, top)
    ticket_hall_props(k, F2)
    ends(k, top)


def soffit(k, top):
    """橫跨兩家改札的弧形鋁板看板。"""
    ax, ay, r = GX + 1.35, F2 + 4.35, 1.75
    za, zb = -32.4, -63.1
    pt = lambda a, rr=r: (ax - rr * math.cos(a), ay + rr * math.sin(a))
    def strip(a0, a1, z0, z1, n, rr=r, **kw):
        """從 -z 讀向 +z：人面向 +x。"""
        for i in range(n):
            p, q = a0 + (a1 - a0) * i / n, a0 + (a1 - a0) * (i + 1) / n
            (x0, y0), (x1, y1) = pt(p, rr), pt(q, rr)
            V = [(x0, y0, z0), (x0, y0, z1), (x1, y1, z1), (x1, y1, z0)]
            N = [(-math.cos(p), math.sin(p), 0)] * 2 + [(-math.cos(q), math.sin(q), 0)] * 2
            uv = [(0, 1 - i / n), (1, 1 - i / n), (1, 1 - (i + 1) / n), (0, 1 - (i + 1) / n)]
            k.mesh(V, N, [(0, 1, 2), (0, 2, 3)], kw.get('color', 0xdadbd8), kw.get('kind', 'metal'), uv, kw.get('card'), kw.get('lit', 0))
    edges = list(np.arange(zb, za, 2.56)) + [za]
    for p, q in zip(edges, edges[1:]):
        strip(-1.0, 1.3, p + .008, q - .008, 14)
        strip(-1.0, 1.3, q - .008, q + .008, 5, r - .012, color=0x3c3e40, kind='paint')
    # 看板前後的端面與背面
    for z, s in ((za, 1), (zb, -1)):
        pts = [(*pt(a), z) for a in np.linspace(-1.0, 1.3, 10)] + [(ax + .3, ay + 1.6, z), (ax + .3, ay - 1.45, z)]
        k.poly(0xcfd0ce, pts if s < 0 else pts[::-1], two=True)
    k.box(0x9b9c9a, ax - .3, ay - 1.47, (za + zb) / 2, 1.3, .06, za - zb)
    def band(name, z0, z1, a0, a1, img, lit):
        k.cards[name] = img
        strip(a0, a1, z0, z1, 8, r + .012, color=0xffffff, kind='atlas', card=name, lit=lit)
    c = X.Card(14, 1.3, X.RED, 100)
    c.text('NANKAI', .08, .5, .42, font=X.EN)
    c.text('なんば・新今宮・天下茶屋・和歌山市（泉佐野のりかえ）方面', .25, .34, .25, maxw=.52)
    c.text('for NAMBA, SHIN-IMAMIYA, TENGACHAYA, WAKAYAMASHI (Change at IZUMISANO)', .25, .7, .15, maxw=.52)
    c.text('南海線のりば', .82, .34, .3)
    c.text('NANKAI LINE', .82, .7, .2)
    band('nankaiband', -46.6, -32.6, -.3, .44, c.done(), 1.05)
    c = X.Card(16.2, 1.3, X.JR, 100)
    c.text('JR線のりば', .035, .34, .34)
    c.text('JR Line', .035, .72, .23)
    c.text('京都・新大阪・大阪・和歌山（日根野のりかえ）方面', .185, .34, .26, maxw=.5)
    c.text('for Kyōto, Shin-Ōsaka, Ōsaka, Wakayama (Transfer at Hineno)', .185, .72, .18, maxw=.5)
    c.text('JR', .775, .5, .62, font=X.EN)
    c.text('JR西日本', .84, .52, .3)
    band('jrband', -62.8, -46.6, -.3, .44, c.done(), 1.05)
    def gate(letter, flip):
        c = X.Card(5.4, .88, '#d3d3cf', 150)
        x = .02 if flip else .36
        W, HH = c.im.size
        c.d.polygon([(x * W, 0), ((x + .62) * W, 0), ((x + .6) * W, HH), ((x + .02) * W, HH)], fill=X.JR_LIGHT)
        c.ring(letter, x + .1, .5, .36)
        c.ring(letter, x + .52, .5, .36)
        c.text('GATE', x + .31, .52, .56, align='c', font=X.HEAVY, maxw=.27)
        t = .82 if flip else .19
        c.text('入 口', t, .36, .36, '#26282c', 'c')
        c.text('Entrance', t, .74, .24, '#26282c', 'c')
        return c.done()
    def pick():
        c = X.Card(2.1, .88, '#62ab33', 150)
        c.text('きっぷ受取', .06, .27, .26, maxw=.88)
        c.text('Pick-up Only', .06, .52, .16)
        c.rect('#eef3e8', 0, .68, 1, .32)
        c.text('予約したきっぷも受取可能', .06, .84, .17, '#2f6f1f', maxw=.88)
        return c.done()
    band('pick', -63.08, -61.02, -.8, -.32, pick(), 1.0)
    band('gateB', -61, -55.6, -.8, -.32, gate('B', False), 1.0)
    band('gateA', -52.1, -46.9, -.8, -.32, gate('A', True), 1.0)
    c = X.Card(4.8, .88, '#d3d3cf', 130)
    c.rect(X.RED, 0, 0, .5, 1)
    c.text('南海線 入口', .04, .5, .42, maxw=.42)
    c.text('NANKAI Entrance', .96, .5, .3, '#26282c', 'r', .42)
    band('nankaigate', -41.8, -37, -.8, -.32, c.done(), 1.0)
    # 下緣的方形燈孔（2018 年照片）
    for z in np.arange(-45.8, -33.2, .82):
        if abs(z + 39.4) < 2.7:
            continue
        a = -.62
        x, y = pt(a, r + .006)
        with k.at(x, y, z):
            k.box(0x1c1e21, 0, 0, 0, .03, .26, .34, tilt=-a)


def gate_hall(k, top):
    y = F2
    x0, xb = GX + .6, 15.75
    # 內側天花與牆
    k.rect('flat', ((x0 + xb) / 2, y + 4.1, -47), xb - x0, 33, (0, -1, 0), FLAT, 7)
    k.rect('panel', (xb, y + 2.05, -47), 33, 4.1, (-1, 0, 0), PANEL, 10)
    k.rect('panel', (GX + 1.6, y + 5.35, -46.9), 33.8, 2.6, (-1, 0, 0), PANEL, 6)
    k.rect('panel', (x0, y + 2.05, -30.5), 1, 4.1, (-1, 0, 0), PANEL, 6)
    for z, n in ((-46.6, 1), (-46.6, -1)):
        k.rect('panel', (11.6, y + 2.05, z + n * .1), 8.4, 4.1, (0, 0, n), PANEL, 8)
    k.rect('panel', (11.4, y + 2.05, -31), 8.7, 4.1, (0, 0, -1), PANEL, 8)
    for x in (8.6, 11, 13.4):
        for i, z in enumerate(np.arange(-33.2, -63, -2.45)):
            k.downlight(x, y + 4.098, z, 84 if (i + int(x)) % 2 == 0 else 0, .15, 7)
    # 柱
    for x, z, r in ((GX + .5, -32.6, .55), (GX + .5, -46.6, .55), (GX + .5, -63.3, .5), (-6.9, -36, .42), (-6.9, -57, .42)):
        with k.at(x, y, z):
            k.lathe(0xb9bcbd, [(r * 1.05, 0), (r * 1.05, .12), (r, .125), (r, 2.4)], 28, 'metal')
            k.lathe(0xb9bcbd, [(r, 2.415), (r, 4.6)], 28, 'metal')
            k.lathe(0xb9bcbd, [(r, 4.615), (r, 6.35), (r * 1.3, 6.55), (r * 1.3, 6.6)], 28, 'metal')
            k.lathe(0x2b2d30, [(r * .98, 2.39), (r * .98, 4.63)], 28)
    # 改札機
    for z, n, col, l in ((-39.4, 5, '#c32132', ''), (-49.4, 3, '#1672b8', 'A'), (-58.3, 5, '#1672b8', 'B')):
        with k.at(GX, y, z):
            ticket_gate(k, n, col, l)
    def qr():
        c = X.Card(.95, .95, '#1d1f23', 150)
        c.text('∧', .5, .17, .22, align='c', font=X.JP, bold=.08)
        c.text('QR', .5, .46, .36, align='c')
        c.rect('#d8453b', .2, .66, .6, .2, .03)
        c.text('チケット', .5, .76, .12, align='c')
        return c.done()
    for z in (-57.2, -59.4):
        k.card('qr', qr, 4.1, y + .012, z, .95, .95, (0, 1, 0), lit=0)
    # 改札之間：窗口、腰牆
    def counter(z, w, title, color):
        k.box(0xb2b5b7, GX + .6, y + .5, z, .9, 1, w, skip='b')
        k.box(0xeceae4, GX + .5, y + 1.02, z, 1.15, .05, w + .06, .012)
        k.box(0xbfc2c3, GX + 1.0, y + 1.9, z, .1, 1.8, w)
        k.box(0xb2b5b7, GX + .6, y + 2.68, z, .9, .46, w)
        k.card('win' + title, lambda: win(title, color, w), GX + .14, y + 2.68, z, w, .42, (-1, 0, 0), lit=1.1)
        k.poly(BLUE_GLASS, [(GX + .2, y + 1.05, z + w / 2), (GX + .2, y + 1.05, z - w / 2), (GX + .2, y + 2.45, z - w / 2), (GX + .2, y + 2.45, z + w / 2)][::-1], 'glass')
        for i in range(4):
            k.box(0xaeb2b4, GX + .2, y + 1.75, z - w / 2 + i * w / 3, .05, 1.42, .05, kind='metal')
        k.box((1, .93, .8), GX + .6, y + 2.42, z, .3, .03, w - .3, kind='lit', lit=4)
        k.lamp(GX + .6, y + 2.3, z, 16, .3)
        for i in (-1, 1):
            k.box(0x2b2f36, GX + .72, y + 1.24, z + i * w * .22, .06, .32, .46)
    def win(title, color, w):
        c = X.Card(w, .42, color, 130)
        c.text(title, .04, .5, .5, maxw=.55)
        c.text('Ticket Office', .96, .5, .36, align='r', maxw=.36)
        return c.done()
    counter(-34.7, 3.0, 'きっぷうりば', X.RED)
    counter(-44.4, 3.2, '精算・ご案内', X.RED)
    for z, w in ((-47.4, .5), (-51.6, 1.2)):
        k.box(0xb2b5b7, GX + .6, y + 1.5, z, .8, 3, w, skip='b')
    kiosk(k, GX + .55, -53.9, y, seed=4)
    gate_b_side(k, y, xb)
    # 改札內：發車看板、樓梯口、海報
    def board(plat, color, dest, en):
        def draw():
            c = X.Card(3.4, 2.5, '#15171b', 130)
            c.d.ellipse((.04 * c.im.width, .05 * c.im.height, .04 * c.im.width + .2 * c.im.height, .25 * c.im.height), fill='#f2f0ea', outline='#5d6268', width=6)
            X0, Y0 = .04 * c.im.width + .1 * c.im.height, .15 * c.im.height
            c.d.line((X0, Y0, X0 - 20, Y0 + 26), fill='#1d1d1f', width=7)
            c.d.line((X0, Y0, X0 - 34, Y0 + 8), fill='#1d1d1f', width=5)
            c.rect(color, .24, .05, .72, .2)
            c.text(dest, .27, .12, .085, maxw=.66)
            c.text(en, .27, .2, .05, maxw=.66)
            c.text(plat, .12, .4, .16, align='c')
            c.text('のりば', .12, .53, .06, '#cfd6e6', 'c')
            for i in range(4):
                yy = .36 + i * .11
                c.rect(['#f0a030', '#59c36a', '#f0a030', '#e8e6df'][i], .27, yy - .03, .15, .06)
                c.rect('#e8e6df', .46, yy - .026, .13, .052)
                c.rect('#e8e6df', .64, yy - .026, .2 + i % 2 * .08, .052)
            c.rect('#2b3038', .04, .78, .92, .17, .02)
            c.text('↓ ホーム 1F', .5, .865, .1, '#f2c200', 'c')
            return c.done()
        return draw
    for z, plat, color, d, e in ((-56.2, '3・4', '#1672b8', '天王寺・大阪・京都方面', 'HARUKA / Kansai Airport Rapid'), (-41.8, '1・2', X.RED, 'なんば方面', 'rapi:t / Airport Express')):
        k.box(0x15171b, 9.75, y + 1.55, z, .4, 3.1, 3.6, .02)
        k.card('board' + plat, board(plat, color, d, e), 9.54, y + 1.75, z, 3.4, 2.5, (-1, 0, 0), lit=1.35)
    k.card('mapjr', lambda: X.route_map(1.9, 1.5, 120, '#1d6fb8'), 9.54, y + 1.6, -53.2, 1.9, 1.5, (-1, 0, 0), lit=1.2, frame=.05)
    for z in (-59.6, -50, -37.6):
        with k.at(12.6, y, z):
            for s in (-1, 1):
                k.box(0xb1ada3, .25, .5, s * 1.4, 4, 1, .1, skip='b')
                k.rod(STEEL, (-1.75, 1.1, s * 1.4), (2.25, 1.1, s * 1.4), .028, 7)
            k.box(0xb1ada3, 2.25, .5, 0, .1, 1, 2.9, skip='b')
            k.box(0x0e0f11, .25, .01, 0, 4, .012, 2.7, skip='b')
            for i in range(5):
                k.box(0x5a5d60, -1.7 + i * .3, .02, .65, .27, .012, 1.1, skip='b')
                k.box(0xd8b021, -1.57 + i * .3, .028, .65, .03, .006, 1.1, skip='b')
                k.box(0x77736a, -1.7 + i * .3, .02, -.7, .27, .012, 1.1, skip='b')
            for s in (0, 1.3):
                k.tube(0x131417, [(-2.1, .75, s), (-2.0, 1.0, s), (-1.6, 1.0, s), (.2, .3, s)], .04, 6, 'paint')
    big = [((-61.4, 3.4), lambda: X.scenery(3.2, 2.4, 95, 51, ('#ffd873', '#f29a3f'), ('#c7583a', '#7f2f3c', '#35203a'), 'Welcome!', 'Enjoy your rail trip', '#4a1d22')),
           ((-55, 3), lambda: X.scenery(3.2, 2.4, 95, 52, ('#cfe6f2', '#f5f1e6'), ('#9fc0cf', '#6d93ad', '#3a5a7c'), '雪の北陸へ', 'Snow country', '#1d3b57')),
           ((-49.3, 3), lambda: X.scenery(3.2, 2.4, 95, 53, ('#e7d6ef', '#f3b9c0'), ('#a884b8', '#6d5a94', '#34315f'), '京都の冬', 'Kyoto in winter', '#3b2a55')),
           ((-36, 3), lambda: X.scenery(3.2, 2.4, 95, 54, ('#ffd2b0', '#ef7f62'), ('#b84b45', '#7d2f45', '#331c36'), '難波へ', 'to NAMBA', '#5a1c20'))]
    for i, ((z, w), img) in enumerate(big):
        k.card(f'big{i}', img, xb - .06, y + 2.35, z, 3.2, 2.4, (-1, 0, 0), lit=1.0, frame=.05)
    # 盡頭的窗
    k.rect('panel', (11.2, y + .55, -63.5), 9.6, 1.1, (0, 0, 1), PANEL, 7)
    k.rect('panel', (11.2, y + 3.45, -63.5), 9.6, 1.3, (0, 0, 1), PANEL, 7)
    k.poly((.012, .02, .045), [(6.4, y + 1.1, -63.6), (16, y + 1.1, -63.6), (16, y + 2.8, -63.6), (6.4, y + 2.8, -63.6)], 'lit', lit=1)
    rng = random.Random(9)
    for _ in range(45):
        k.box((1, rng.uniform(.6, .9), rng.uniform(.3, .8)), rng.uniform(6.6, 15.8), y + rng.uniform(1.2, 2.6), -63.58, rng.uniform(.06, .3), .06, .01, kind='lit', lit=rng.uniform(.5, 2))
    for x in np.arange(6.9, 16, 1.5):
        k.box(0xb7babb, x, y + 1.95, -63.48, .08, 1.7, .1, kind='metal')


def case_poster(k, name, img, x, y, z, w=.9, h=1.25, n=(-1, 0, 0), lit=.95):
    """牆上的海報框。"""
    k.card(name, img, x, y, z, w, h, n, lit=lit, frame=.035)


def stand_board(k, x, y, z, name, img, w=.62, h=.95, yaw=0, lit=0):
    """雙柱落地立牌，正面朝局部 +x。"""
    with k.at(x, y, z, yaw):
        for s in (-1, 1):
            k.rod(STEEL, (0, .02, s * (w / 2 + .05)), (0, 1.5, s * (w / 2 + .05)), .018, 7)
            k.box(0x8d9294, 0, .02, s * (w / 2 + .05), .42, .03, .07, .01)
        k.box(0xd9dbdb, 0, .55 + h / 2, 0, .03, h + .06, w + .06)
        for s in (-1, 1):
            k.card(name, img, s * .018, .55 + h / 2, 0, w, h, (s, 0, 0), lit=lit)


def gate_b_side(k, y, xb):
    """GATE B 左邊的綠色售票機、欄杆告示，和改札內的螢幕、海報（2026 年 6 月照片）。"""
    white = lambda: X.screen(.66, .44, 150, '#ffffff', '#3c6b2f', '#74b62c', 3)
    for z in (-61.6, -62.55):
        with k.at(GX + .12, y, z, math.pi):
            machine(k, 'g', 0xa9adb0)
        k.box(0xc9cccd, GX + .16, y + 1.98, z, .12, .62, .8)
        k.box(0x7dbb2f, GX + .097, y + 2.2, z, .006, .1, .78)
        k.card('mach', white, GX + .095, y + 1.9, z, .74, .46, (-1, 0, 0), lit=2.1)
        k.lamp(GX - .1, y + 1.9, z, 7, .2, (.9, 1, .92), (-1, 0, 0))
    railing(k, [(GX + .75, -61.0), (GX + .75, -63.35)], y)
    railing(k, [(GX + .2, -60.95), (GX + 2.6, -60.95)], y)
    kinds = [('のりかえ案内', '#2c5a9a'), ('運賃のご案内', '#b3473a'), ('お知らせ', '#3f7f4a'), ('ご利用案内', '#7a5a9a'), ('Rail Pass', '#c98a1e'), ('構内図', '#33506b')]
    img = lambda i: (lambda: X.notice(.9, 1.25, 105, 70 + i, *kinds[i], photo=i % 3 != 2))
    for i, x in enumerate((GX + 1.3, GX + 2.25)):
        k.card(f'note{i}', img(i), x, y + 1.0, -60.93, .78, 1.08, (0, 0, 1), lit=.5, frame=.03)
        k.card(f'note{i + 2}', img(i + 2), x, y + 1.0, -60.97, .78, 1.08, (0, 0, -1), lit=.5)
    # 側牆一整排告示框
    for z0, n in ((-63.0, 2), (-59.2, 2), (-53.0, 2), (-47.8, 0), (-44.0, 4), (-34.0, 1)):
        for i in range(n):
            j = (i + int(-z0)) % 6
            case_poster(k, f'note{j}', img(j), xb - .05, y + 1.3, z0 + .55 + i * 1.12)
    # 整排落地告示架，正對改札
    for i, z in enumerate((-60.9, -59.95)):
        stand_board(k, 11.1, y, z, f'note{(i + 4) % 6}', img((i + 4) % 6), .82, 1.14, lit=.7)
    # 運行情報大螢幕、手寫白板
    k.box(0x17191d, 8.75, y + 1.55, -55.75, .1, 1.24, 2.1, .02)
    k.box(0x2b2e34, 8.8, y + .5, -55.75, .16, 1.0, .5, skip='b')
    k.card('service', lambda: X.service(1.98, 1.1, 170), 8.69, y + 1.55, -55.75, 1.98, 1.1, (-1, 0, 0), lit=1.6)
    def white_board():
        c = X.Card(.9, 1.2, '#eef0ee', 150)
        c.text('ご案内', .5, .09, .075, '#b3231d', 'c')
        for i, t in enumerate(('月日', '時間', '線名', '区間', '理由', '状況')):
            c.text(t, .07, .22 + i * .125, .06, '#33383d')
            c.rect('#9aa0a5', .3, .245 + i * .125, .62, .004)
        return c.done()
    with k.at(GX - .02, y, -55.35):
        k.box(0xaeb2b4, .03, .72, 0, .03, 1.28, .96, tilt=-.12)
        k.card('whiteboard', white_board, .008, .72, 0, .9, 1.2, (-math.cos(.12), math.sin(.12), 0), lit=0)
    # 吊掛的電梯指標與發車資訊
    def lift():
        c = X.Card(2.9, .52, '#1b1e23', 130)
        c.rect('#f3f3ef', .02, .12, .13, .76, .06)
        c.text('↑↓', .085, .5, .42, '#1b1e23', 'c', font=X.JP, bold=.06)
        c.text('ホーム階行き エレベーター', .18, .36, .34, maxw=.79)
        c.text('Elevator to platform', .18, .74, .22, '#cfd6e6')
        return c.done()
    for z in (-59.9, -51.2):
        k.box(0x1b1e23, 9.1, y + 2.72, z, .1, .56, 2.96)
        k.card('lift', lift, 9.04, y + 2.72, z, 2.9, .52, (-1, 0, 0), lit=1.1)
        for s in (-1, 1):
            k.rod(0x9a9d9f, (9.1, y + 3.0, z + s * 1.2), (9.1, y + 4.1, z + s * 1.2), .015, 5)
    # 收費區外的落地告示：柱子前，不在動線上
    for i, z in enumerate((-46.2, -47.0)):
        stand_board(k, 5.72, y, z, f'note{i * 3}', img(i * 3), .6, .84, lit=.3)


def ticket_hall_props(k, y):
    """售票處前的立牌、紅色圍欄和白色櫃台（2026 年 6 月照片）。"""
    art = lambda: X.digital_ticket(.86, 1.24, 170)
    for z in (-38.55, -39.5, -40.45):
        with k.at(-7.75, y, z):
            for s in (-1, 1):
                k.box(0x9ea2a4, 0, .82, s * .455, .05, 1.42, .035)
                k.box(0x9ea2a4, 0, .1, s * .42, .5, .035, .035)
                for e in (-1, 1):
                    k.rod(0x55585b, (e * .23, .045, s * .42 - .015), (e * .23, .045, s * .42 + .015), .045, 8, kind='paint', caps=True)
            k.box(0xa8abad, 0, .3, 0, .035, .3, .9)
            for s in (-1, 1):
                k.card('digital', art, s * .02, .93, 0, .86, 1.14, (s, 0, 0), lit=.45)
            k.box(0xd5d7d6, 0, .93, 0, .036, 1.2, .9)
    red = 0xb3261f
    rope(k, [(-8.5, -48.2), (-8.5, -49.7), (-8.5, -51.2)], y, red)
    rope(k, [(-8.5, -52.9), (-8.5, -54.4), (-8.5, -55.9)], y, red)
    def ride():
        return X.scenery(.62, .95, 170, 61, ('#1f4f8f', '#6fb3d9'), ('#4f8fb5', '#2c6590', '#173a5e'), 'はるか', 'Try the train to Kyoto')
    stand_board(k, -8.15, y, -47.55, 'ride', ride)
    # 白色櫃台
    with k.at(-7.6, y, -58.6):
        k.box(0xd9dbda, 0, .48, 0, .8, .94, 2.3, .02)
        k.box(0xeceeed, 0, .965, 0, .86, .04, 2.36, .01)
        k.box(0x9fa3a4, .405, .24, .7, .01, .26, .5)
    # 南海窗口左邊的門與告示
    k.box(0x7d8285, -12.06, y + 1.1, -36.3, .06, 2.2, 1.1)
    k.box(0x5d6265, -12.05, y + 1.1, -36.3, .07, 2.2, .02)
    k.card('note2', None, -12.02, y + 1.45, -36.05, .36, .5, (1, 0, 0), lit=.25)
    k.card('note5', None, -12.02, y + 1.45, -36.6, .36, .5, (1, 0, 0), lit=.25)
    k.box((.95, .97, .9), -12.0, y + 2.42, -36.3, .1, .22, .8, kind='lit', lit=1.3)
    k.card('note3', None, -12.04, y + 1.75, -47.0, .5, .7, (1, 0, 0), lit=.4, frame=.02)
    k.card('note0', None, -12.04, y + 1.55, -56.4, .8, 1.1, (1, 0, 0), lit=.6, frame=.03)
    k.card('note4', None, -12.04, y + 1.55, -62.3, .8, 1.1, (1, 0, 0), lit=.6, frame=.03)


def offices(k, top):
    """左側售票處：上排燈箱、紅藍橫條、斜螢幕、凹進去的窗口與售票機（2026 年 6 月照片）。"""
    y, x = F2, -12.1
    P = lambda c, w, h: k.rect('panel', (x, c[0], c[1]), w, h, (1, 0, 0), PANEL, 11)
    H = top - y
    open_top = 2.6
    # 牆面：窗口高度以下只留兩側
    P((y + (open_top + H) / 2, -46.9), 33.8, H - open_top)
    spans = [(-35.3, -37.4), (-46.7, -47.3), (-55.9, -56.9), (-61.3, -63.8)]
    for a, b in spans:
        P((y + open_top / 2, (a + b) / 2), a - b, open_top)
    def recess(a, b, back, floor=True):
        w, z = a - b, (a + b) / 2
        k.box(back, x - 1.15, y + open_top / 2, z, .06, open_top, w)
        k.box(0xc4c7c8, x - .6, y + open_top - .03, z, 1.2, .06, w)
        for e in (a, b):
            k.box(0xa3a6a8, x - .6, y + open_top / 2, e, 1.2, open_top, .05)
        k.box((1, .94, .82), x - .55, y + open_top - .08, z, .22, .03, w - .5, kind='lit', lit=5)
        for i in range(max(1, round(w / 2.2))):
            k.lamp(x - .5, y + open_top - .15, b + (i + .5) * w / max(1, round(w / 2.2)), 26, .3)
    def strip(name, a, b, color, items):
        w, z = a - b, (a + b) / 2
        def draw():
            c = X.Card(w, .42, color, 110)
            for t in items:
                c.text(*t)
            return c.done()
        k.box(0x23262b, x + .14, y + 2.98, z, .3, .46, w + .06)
        k.card(name, draw, x + .3, y + 2.98, z, w, .42, (1, 0, 0), lit=.95)
    def screens(a, b, kinds):
        n = len(kinds)
        w = (a - b) / n
        for i, (bg, ink, ac, head) in enumerate(kinds):
            z = a - (i + .5) * w
            nx, ny = math.cos(.2), -math.sin(.2)
            k.card(f'scr{bg}{head}', lambda bg=bg, ink=ink, ac=ac, head=head: X.screen(1.9, .74, 130, bg, ink, ac, len(head or '') + 3, head), x + .24, y + 2.36, z, w - .08, .74, (nx, ny, 0), lit=1.6)
        k.box(0x1b1d21, x + .12, y + 2.36, (a + b) / 2, .12, .84, a - b)
        k.lamp(x + .7, y + 2.3, (a + b) / 2, 22, .5, (.75, .85, 1), (1, -.4, 0))
    white = ('#f3f6f8', '#2c4a66', '#3d77b5')
    # 南海
    recess(-37.4, -46.7, 0xa9713f)
    strip('nkstrip', -37.4, -46.7, '#b3231d', [('Ticket Office', .13, .5, .5, '#ffffff', 'c'), ('NANKAI', .38, .5, .46, '#ffffff', 'c'), ('きっぷうりば', .68, .5, .5, '#ffffff', 'c'), ('Tickets', .86, .5, .46, '#ffffff', 'c')])
    screens(-37.5, -46.6, [('#1c3f7a', '#ffffff', '#c23a5a', 'Welcome to Osaka'), white + ('Express',), white + ('Fare',), ('#fbeef2', '#5a2b3c', '#c8577c', 'Map')])
    k.box(0x3a2f2a, x - .1, y + .5, -39.7, .7, 1, 4.4, skip='b')
    k.box(0xe9e5dc, x - .02, y + 1.02, -39.7, .9, .05, 4.5, .01)
    k.card('nkplate', lambda: (lambda c: (c.text('NANKAI', .5, .52, .6, '#1d1d1f', 'c', font=X.EN), c.done())[1])(X.Card(2, .46, '#f6f4ef', 130)), x - 1.1, y + 1.72, -39.7, 2, .46, (1, 0, 0), lit=1.1)
    for dz in (-1.3, .1, 1.4):
        k.box(0x2b2f36, x - .1, y + 1.24, -39.7 + dz, .06, .34, .5)
    for i in range(5):
        with k.at(x - .22, y, -42.75 - i * .86):
            machine(k, 'r')
    def namba():
        c = X.Card(5.9, 1.8, X.RED, 110)
        X.gradient(c.im, (0, 0, c.im.width, c.im.height), '#e2402c', '#b01c14')
        # 示意列車：深藍車頭輪廓
        W, HH = c.im.size
        c.d.ellipse((.03 * W, .34 * HH, .26 * W, 1.5 * HH), fill='#173a7a')
        c.d.ellipse((.09 * W, .42 * HH, .2 * W, .8 * HH), fill='#0c1a38')
        for s in (.075, .215):
            c.d.ellipse((s * W - 13, .84 * HH - 13, s * W + 13, .84 * HH + 13), fill='#fff1c4')
        c.text('OSAKA', .37, .2, .13)
        c.text('to', .32, .5, .24)
        c.text('NAMBA!', .39, .5, .38, font=X.EN)
        c.text('なんば行き・特急／空港急行', .32, .83, .12, maxw=.62)
        return c.done()
    k.card('namba', namba, x + .05, y + 4.12, -40.4, 5.9, 1.8, (1, 0, 0), lit=.95, frame=.05)
    k.card('nkmap', lambda: X.route_map(2.8, 1.8, 110, '#1d4fa0'), x + .05, y + 4.12, -44.85, 2.8, 1.8, (1, 0, 0), lit=1.0, frame=.05)
    # JR
    recess(-47.3, -55.9, 0x3b4a5c)
    strip('jrstrip', -47.3, -55.9, '#143a78', [('JRのきっぷの購入はこちら', .3, .5, .5, '#ffffff', 'c'), ('Tickets', .62, .5, .5, '#ffffff', 'c'), ('JR', .95, .5, .5, '#ffffff', 'c')])
    screens(-47.4, -55.8, [white + ('IC / Fare',), ('#1238b8', '#ffffff', '#0d2a86', 'Blue vending machine'), ('#13a352', '#ffffff', '#0d7a3c', 'Green vending machine'), ('#1fae5c', '#ffffff', '#0d7a3c', 'Reservation')])
    for i in range(8):
        with k.at(x - .22, y, -48.15 - i * .98):
            machine(k, 'b' if i < 3 else 'g')
    k.card('greenlow', lambda: (lambda c: (c.text('ONLINE 受取・Pick-up', .5, .5, .5, '#ffffff', 'c'), c.done())[1])(X.Card(4.6, .3, '#3f9a35', 100)), x - 1.1, y + 1.95, -53, 4.6, .3, (1, 0, 0), lit=1.1)
    def direct():
        c = X.Card(5.4, 1.8, '#eef3f7', 110)
        c.rect('#29a3dc', 0, 0, .2, 1)
        c.rect('#ffffff', .055, .2, .09, .6, .04)
        c.rect('#1d3350', .065, .26, .07, .4, .02)
        c.text('Direct access to Osaka, Kyoto', .24, .13, .11, '#c8372b', maxw=.5)
        c.rect('#c8372b', .24, .36, .5, .07)
        c.rect('#1c5aa8', .24, .6, .42, .07)
        for i in range(6):
            c.rect('#ffffff', .27 + i * .08, .3, .06, .44, .02)
            c.d.rounded_rectangle(((.27 + i * .08) * c.im.width, .3 * c.im.height, (.33 + i * .08) * c.im.width, .74 * c.im.height), 8, outline='#33506e', width=4)
        c.text('Direct access to Tennoji, Osaka', .24, .88, .1, '#1c5aa8', maxw=.5)
        c.rect('#123f86', .77, 0, .23, 1)
        c.text('HARUKA', .885, .12, .11, align='c')
        c.rect('#ffffff', .79, .24, .19, .26, .02)
        c.rect('#ffffff', .79, .66, .19, .26, .02)
        c.text('Airport Rapid', .885, .58, .08, align='c', maxw=.19)
        for yy in (.31, .73):
            c.rect('#2f9fd0', .81, yy, .06, .12, .02)
            c.rect('#6aa52c', .9, yy, .06, .12, .02)
        return c.done()
    k.card('direct', direct, x + .05, y + 4.12, -51.3, 5.6, 1.8, (1, 0, 0), lit=.95, frame=.05)
    # みどりの窓口
    recess(-56.9, -61.3, 0x8f8a7e)
    strip('midori', -56.9, -61.3, '#3f9a35', [('みどりの窓口', .06, .5, .56), ('JR Ticket Office', .95, .5, .42, '#ffffff', 'r')])
    k.box(0xe6e2d9, x - .1, y + .5, -59.1, .7, 1, 4.1, skip='b')
    k.box(0xf4f2ec, x - .02, y + 1.02, -59.1, .9, .05, 4.2, .01)
    k.card('mdscreen', lambda: X.screen(3.4, .8, 100, '#10331a', '#d9f5d6', '#3f9a35', 6), x - 1.1, y + 1.95, -59.1, 3.4, .8, (1, 0, 0), lit=1.4)
    for dz in (-1.2, 0, 1.2):
        k.box(0x2b2f36, x - .1, y + 1.24, -59.1 + dz, .06, .34, .5)
    k.card('big1', None, x + .05, y + 4.12, -58.9, 3.2, 1.8, (1, 0, 0), lit=.95, frame=.05)
    # 時鐘、高窗
    with k.at(x + .08, y + 4.2, -47.2):
        ring = lambda r, t, c, o: k.tube(c, [(o, r * math.cos(a), r * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 33)], t, 7, 'paint')
        ring(.47, .05, 0x141517, .04)
        ring(.37, .02, 0x33363a, .07)
        k.poly(0x25282c, [(.03, .45 * math.cos(a), .45 * math.sin(a)) for a in np.arange(28) * math.pi / 14])
        for i in range(8):
            a = i * math.pi / 4
            with k.at(.04, .56 * math.cos(a), .56 * math.sin(a)):
                k.lathe(0x141517, [(.0, -.07), (.06, -.03), (.06, .03), (0, .07)], 8)
        for i in range(12):
            a = i * math.pi / 6
            k.rod(0xf1ede2, (.05, .28 * math.cos(a), .28 * math.sin(a)), (.05, .34 * math.cos(a), .34 * math.sin(a)), .008, 4, kind='paint')
        for L, r, h in ((.2, .013, 18.58 / 12), (.3, .009, 35 / 60)):   # 18:35，和抵達時間一致
            a = h * 2 * math.pi
            k.rod(0xf1ede2, (.07, 0, 0), (.07, L * math.cos(a), -L * math.sin(a)), r, 4, kind='paint')
    for z in (-42.6, -51.6):
        k.box(0x6a6d6f, x + .02, y + 5.75, z, .06, .8, 2.6)
        k.box(0x111a1c, x + .055, y + 5.75, z, .02, .68, 2.46)
        k.box((.35, .55, .6), x + .07, y + 5.98, z, .005, .04, 1.9, kind='lit', lit=1.2)
    k.box(0x6d7072, x + .02, y + .07, -46.9, .05, .14, 33)
    # 排隊圍欄（紅帶）與價目立牌
    rope(k, [(-10.3, -38.9), (-8.7, -38.9), (-8.7, -40.7), (-8.7, -42.6)], y, 0xb3261f)
    # 南海服務中心：靠航廈的轉角
    k.block('panel', (-9.6, y + H / 2, -33), (5.2, H, 4.6), PANEL, 10, 'ne')
    def center():
        c = X.Card(4.3, 1.5, '#f5f3f0', 130)
        c.text('NANKAI', .5, .32, .36, '#1d1d1f', 'c', font=X.EN)
        c.rect(X.RED, 0, .64, 1, .36)
        c.text('TICKET INFORMATION', .5, .82, .2, '#ffffff', 'c')
        return c.done()
    k.card('nkcenter', center, -6.93, y + 3.9, -33, 4.3, 1.5, (1, 0, 0), lit=1.0, frame=.05)
    k.box(0x2b2e33, -6.98, y + 1.35, -33, .05, 2.3, 3.9)
    k.card('nkroom', lambda: X.screen(3.7, 2.1, 60, '#e9dcc6', '#a2622f', '#b3231d', 14), -6.94, y + 1.35, -33, 3.7, 2.1, (1, 0, 0), lit=.8)
    k.card('big3', None, -9.6, y + 4.1, -35.36, 3.2, 1.8, (0, 0, -1), lit=.95, frame=.05)


def ends(k, top):
    y, H = F2, top - F2
    # 航廈側：回頭看 Terminal 1
    for s in (-1, 1):
        k.rect('panel', (s * 8.1 + (0 if s < 0 else 0), y + H / 2, -30.05), 8.2, H, (0, 0, -1), PANEL, 8)
        k.rect('panel', (s * 8.1, y + 1.7, -30.0), 8.2, 3.4, (0, 0, 1), PANEL, 4)
    k.rect('panel', (0, y + 5, -30.05), 8, 3.2, (0, 0, -1), PANEL, 9)
    k.rect('panel', (13.9, y + H / 2, -30.05), 3.6, H, (0, 0, -1), PANEL, 5)
    def t1():
        c = X.Card(6, 1.5, '#0c1220', 130)
        c.text('Terminal 1', .5, .24, .32, align='c')
        for i, (t, col) in enumerate((('← 国際線', '#17a6b8'), ('↑ 国内線', '#2a3f8f'), ('国際線 →', '#17a6b8'))):
            c.rect(col, .01 + i * .33, .5, .32, .46)
            c.text(t, .17 + i * .33, .73, .2, align='c')
        return c.done()
    k.card('t1', t1, 0, y + 4.6, -30.25, 6, 1.5, (0, 0, -1), lit=1.2, frame=.06)
    k.card('big0', None, -5.6, y + 5, -30.12, 3.2, 1.8, (0, 0, -1), lit=.95, frame=.05)
    k.card('big2', None, 5.6, y + 5, -30.12, 3.2, 1.8, (0, 0, -1), lit=.95, frame=.05)
    # 盡頭：Aeroplaza／T2 的玻璃門
    z = -63.4
    k.rect('panel', (-2.03, y + 4.75, z), 20.15, 3.7, (0, 0, 1), PANEL, 9)
    k.rect('panel', (-6.7, y + 1.45, z), 10.8, 2.9, (0, 0, 1), PANEL, 9)
    k.rect('panel', (5.3, y + 1.45, z), 3.2, 2.9, (0, 0, 1), PANEL, 7)
    k.rect('floorS', (1.2, y + .004, z - 2), 5, 4, (0, 1, 0), FS, 6)
    k.rect('ribs', (1.2, y + 2.9, z - 2), 5, 4, (0, -1, 0), RIB, 5)
    for s in (-1, 1):
        k.rect('panel', (1.2 + s * 2.5, y + 1.45, z - 2), 4, 2.9, (-s, 0, 0), PANEL, 5)
    k.rect('panel', (1.2, y + 1.45, z - 4), 5, 2.9, (0, 0, 1), PANEL, 5)
    k.card('poster2', None, .1, y + 1.5, z - 3.95, 1.4, 2, (0, 0, 1), lit=1)
    k.card('poster1', None, 2.3, y + 1.5, z - 3.95, 1.4, 2, (0, 0, 1), lit=1)
    k.lamp(1.2, y + 2.8, z - 2, 60, .4)
    k.box((1, .94, .82), 1.2, y + 2.87, z - 2, 3.4, .03, .3, kind='lit', lit=5)
    k.poly((.45, .56, .6), [(-1.3, y, z), (3.7, y, z), (3.7, y + 2.9, z), (-1.3, y + 2.9, z)], 'glass')
    for i in range(5):
        k.box(0xbfc3c4, -1.3 + i * 1.25, y + 1.45, z + .03, .07, 2.9, .09, kind='metal')
    for yy in (.05, 2.3, 2.88):
        k.box(0xbfc3c4, 1.2, y + yy, z + .03, 5.07, .08, .09, kind='metal')
    def t2():
        c = X.Card(6.4, .95, '#f2b705', 120)
        c.rect('#1d1d1f', .02, .14, .13, .72, .1)
        c.text('T2', .085, .52, .5, '#f2b705', 'c')
        c.text('第2ターミナル', .18, .36, .38, '#1d1d1f')
        c.text('Terminal 2', .18, .76, .24, '#1d1d1f')
        c.text('エアロプラザ', .97, .36, .34, '#1d1d1f', 'r')
        c.text('Hotel / Aeroplaza', .97, .76, .23, '#1d1d1f', 'r')
        return c.done()
    k.card('t2', t2, 1.2, y + 3.75, z + .06, 6.4, .95, (0, 0, 1), lit=1.15, frame=.05)
    # 寄物／宅配櫃檯
    with k.at(-5.6, y, -62.2):
        k.box(0xe8e4db, 0, .5, 0, 4.4, 1, .7, .02)
        k.box(0xb5113f, 0, .8, .352, 4.3, .12, .01)
        k.box(0x4c4f54, 0, 1.02, 0, 4.5, .05, .8, .012)
        k.box(0x2b2f36, -1.2, 1.24, 0, .5, .34, .06)
        rng = random.Random(23)
        for i in range(7):
            case(k, -1.9 + i * .62, -.78, rng.choice([0x2b4d6b, 0x7d2f3a, 0x30343a, 0xb59a58, 0x5d7a6c]), rng.uniform(.5, .72))
    def bag():
        c = X.Card(4.8, 1.4, '#c8174b', 110)
        c.text('BAGGAGE DELIVERY', .5, .24, .2, align='c')
        c.text('手荷物一時預かり・配送', .5, .5, .15, align='c')
        c.rect('#ffffff', 0, .68, 1, .32)
        c.text('AIRPORT ⇔ HOTEL', .5, .84, .17, '#1d1d1f', 'c')
        return c.done()
    k.card('bag', bag, -5.6, y + 2.3, z + .06, 4.8, 1.2, (0, 0, 1), lit=1.05, frame=.05)
    k.card('poster2', None, -10.6, y + 1.7, z + .06, 1.4, 2, (0, 0, 1), lit=1, frame=.04)


def case(k, x, z, color, h=.6):
    k.box(color, x, .06 + h / 2, z, .42, h, .25, .045)
    for i in (-.12, 0, .12):
        k.box(0x15171a, x + i, .06 + h / 2, z + .127, .012, h * .8, .004)
    for s in (-1, 1):
        k.box(0x15171a, x + s * .15, .03, z, .05, .06, .2)
        k.box(0x8d9294, x + s * .08, .06 + h + .12, z - .07, .016, .24, .016)
    k.box(0x15171a, x, .06 + h + .25, z - .07, .2, .03, .03)


def make():
    k = Kit()
    np.random.seed(1)
    lobby(k)
    escalator(k)
    bridge(k)
    station(k)
    return k


if __name__ == '__main__':
    k = make()
    for key, v in list(k.surf.items()):
        print(key, len(v), 'quads', round(sum(np.linalg.norm(np.cross(p[1] - p[0], p[3] - p[0])) * d * d for p, _, d in v) / 1e6, 2), 'Mtexel')
    for key, v in k.prop.items():
        print(key, sum(len(m[0]) for m in v), 'verts', sum(len(m[4]) for m in v), 'tris')
    print(len(k.cards), 'cards', sum(c.size[0] * c.size[1] for c in k.cards.values()) / 1e6, 'Mpx', len(k.lamps), 'lamps')
