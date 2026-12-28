"""關西機場場景的貼圖：建材（可重複）與看板圖集。全部用程式畫，不使用照片或商標圖檔。"""
import math
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

JP = '/usr/share/fonts/opentype/ipafont-gothic/ipagp.ttf'
EN = '/usr/share/fonts/opentype/inter/Inter-Bold.otf'
HEAVY = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'

NAVY, RED, JR, JR_LIGHT = '#17233f', '#dc3126', '#0b4ea2', '#1d95d3'


# ---------- 建材 ----------
def noise(n, cells, seed):
    """可接續的平滑雜訊，-1–1。"""
    rng = np.random.default_rng(seed)
    grid = rng.uniform(-1, 1, (cells, cells))
    p = np.arange(n) * cells / n
    i = p.astype(int)
    f = p - i
    f = f * f * (3 - 2 * f)
    j = (i + 1) % cells
    a = grid[i][:, i] * (1 - f)[None] + grid[i][:, j] * f[None]
    b = grid[j][:, i] * (1 - f)[None] + grid[j][:, j] * f[None]
    return a * (1 - f)[:, None] + b * f[:, None]


def tone(color, field):
    base = np.array([int(color[i:i + 2], 16) for i in (1, 3, 5)], float)
    return base[None, None] * (1 + field[..., None])


def finish(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def clay():
    """磚紅大板：4 m × 2.4 m，兩排橫板。"""
    n = 512
    f = noise(n, 5, 1) * .006 + noise(n, 40, 2) * .01 + np.random.default_rng(3).normal(0, .01, (n, n))
    f[:n // 2] += .012
    a = tone('#b08275', f)
    for y in (0, n // 2):
        a[y:y + 3] *= .5
        a[y + 3:y + 5] *= 1.08
    a[:, 0:2] *= .72
    return finish(a)


def lobby_floor():
    """1F 淺灰拋光磚：2.4 m 見方，4 × 4 片。"""
    n = 512
    rng = np.random.default_rng(5)
    f = noise(n, 9, 6) * .02 + rng.normal(0, .012, (n, n))
    for i in range(4):
        for j in range(4):
            f[i * 128:(i + 1) * 128, j * 128:(j + 1) * 128] += rng.uniform(-.022, .022)
    a = tone('#c9c8c2', f)
    for k in range(0, n, 128):
        a[k:k + 1] *= .72
        a[:, k:k + 1] *= .72
    return finish(a)


def station_floor():
    """車站米色石磚：2.4 m 見方，每片 1.2 × 0.6 m，帶細裂紋。"""
    n = 512
    rng = np.random.default_rng(8)
    f = noise(n, 7, 9) * .03 + noise(n, 60, 10) * .025 + rng.normal(0, .018, (n, n))
    for i in range(4):
        for j in range(2):
            f[i * 128:(i + 1) * 128, j * 256:(j + 1) * 256] += rng.uniform(-.03, .03)
    im = finish(tone('#bfb39d', f))
    d = ImageDraw.Draw(im)
    x, y = 330, 0
    while y < 256:
        nx, ny = x + rng.integers(-7, 8), y + rng.integers(9, 22)
        d.line((x, y, nx, ny), fill='#9c907c')
        x, y = nx, ny
    a = np.asarray(im).astype(float)
    for k in range(0, n, 128):
        a[k:k + 2] *= .62
    a[:, 0:2] *= .62
    a[:, 256:258] *= .62
    return finish(a)


def panel():
    """車站牆板：灰色金屬板，2.4 m × 1.45 m 一片，細縫、淡淡的橫向髮絲紋（2026 年 6 月照片）。"""
    n = 512
    hair = np.repeat(np.random.default_rng(13).normal(0, .012, (n, 1)), n, 1)
    sheen = .035 * np.cos(np.linspace(0, 2 * math.pi, n))[:, None]
    f = noise(n, 3, 12) * .02 + hair + sheen + np.random.default_rng(14).normal(0, .006, (n, n))
    a = tone('#a9adb0', f)
    a[0:3] *= .42
    a[3:6] *= 1.12
    a[:, 0:3] *= .42
    a[:, 3:5] *= 1.1
    return finish(a)


def flat():
    """車站天花：2.4 m 見方的平板；細條紋淡到遠看是一整片深灰（2018、2026 年照片）。"""
    n = 512
    y = np.arange(n) % 8
    row = np.where(y < 2, .9, 1.02)
    a = tone('#7f8182', noise(n, 4, 15) * .02) * row[:, None, None]
    a[0:3] *= .7
    a[:, 0:3] *= .8
    return finish(a)


def ribs():
    """天花細條板：0.8 m 見方，8 條。"""
    n = 256
    y = (np.arange(n) % 32) / 32
    row = np.where(y < .2, .34, .92 + .16 * np.sin((y - .2) / .8 * math.pi))
    a = tone('#8d8e8e', np.zeros((n, n))) * row[:, None, None]
    return finish(a)


def tactile():
    """導盲磚：0.6 m 見方，左半圓點、右半條紋以外都用圓點。"""
    im = Image.new('RGB', (256, 256), '#c59a35')
    d = ImageDraw.Draw(im)
    for i in range(12):
        for j in range(12):
            x, y = (i + .5) * 256 / 12, (j + .5) * 256 / 12
            d.ellipse((x - 6, y - 4, x + 6, y + 8), fill='#8d6a1e')
            d.ellipse((x - 6, y - 6, x + 6, y + 6), fill='#e2b950')
    for k in (0, 128):
        d.line((k, 0, k, 256), fill='#7d5e1c', width=2)
        d.line((0, k, 256, k), fill='#7d5e1c', width=2)
    return im


TILES = {'clay': (clay, 4, 2.4), 'floorL': (lobby_floor, 2.4, 2.4), 'floorS': (station_floor, 2.4, 2.4),
         'panel': (panel, 2.4, 1.45), 'ribs': (ribs, .8, .8), 'tactile': (tactile, .6, .6),
         'flat': (flat, 2.4, 2.4)}


# ---------- 看板圖集 ----------
class Card:
    """一張看板。座標 0–1；字高是看板高度的比例。"""

    def __init__(self, w, h, bg, ppm):
        self.W, self.H = max(8, round(w * ppm)), max(8, round(h * ppm))
        self.im = Image.new('RGB', (self.W * 2, self.H * 2), bg)
        self.d = ImageDraw.Draw(self.im)

    def rect(self, c, x, y, w, h, r=0):
        W, H = self.im.size
        self.d.rounded_rectangle((x * W, y * H, (x + w) * W - 1, (y + h) * H - 1), r * H, fill=c)

    def text(self, s, x, y, size, c='#ffffff', align='l', maxw=None, font=None, bold=.03):
        W, H = self.im.size
        jp = any(ord(ch) > 0x2000 for ch in s)
        px = max(5, round(size * H))
        path = font or (JP if jp else EN)
        f = ImageFont.truetype(path, px)
        stroke = max(0, round(px * bold)) if jp else 0
        box = f.getbbox(s, stroke_width=stroke)
        w = box[2] - box[0]
        if maxw and w > maxw * W:
            return self.text(s, x, y, size * maxw * W / w * .995, c, align, None, font, bold)
        self.d.text((x * W, y * H), s, font=f, fill=c, anchor={'l': 'lm', 'c': 'mm', 'r': 'rm'}[align],
                    stroke_width=stroke, stroke_fill=c)

    def ring(self, letter, x, y, r, c='#ffffff'):
        W, H = self.im.size
        X, Y, R = x * W, y * H, r * H
        self.d.ellipse((X - R, Y - R, X + R, Y + R), outline=c, width=max(2, round(R * .13)))
        self.d.text((X, Y), letter, font=ImageFont.truetype(EN, round(R * 1.4)), fill=c, anchor='mm')

    def done(self):
        return self.im.resize((self.W, self.H), Image.LANCZOS)


def gradient(im, box, top, bottom):
    x0, y0, x1, y1 = (round(v) for v in box)
    a = np.linspace(0, 1, max(1, y1 - y0))[:, None, None]
    t, b = (np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float) for c in (top, bottom))
    im.paste(Image.fromarray(np.broadcast_to(t * (1 - a) + b * a, (y1 - y0, x1 - x0, 3)).astype(np.uint8)), (x0, y0))


def scenery(w, h, ppm, seed, sky=('#f2c9a0', '#e58f7a'), hills=('#7f8fa8', '#5a6f8c', '#33475f'), title=None, sub=None, ink='#ffffff'):
    """風景海報：漸層天空、太陽與山。原創示意畫。"""
    c = Card(w, h, '#000000', ppm)
    W, H = c.im.size
    rng = random.Random(seed)
    gradient(c.im, (0, 0, W, H), *sky)
    r = H * .13
    sx, sy = W * rng.uniform(.6, .82), H * rng.uniform(.25, .38)
    c.d.ellipse((sx - r, sy - r, sx + r, sy + r), fill='#fff3dc')
    for j, color in enumerate(hills):
        base, amp, ph = H * (.55 + j * .15), H * (.13 - j * .03), rng.uniform(0, 6)
        pts = [(x, base - amp * (math.sin(x / W * (4 + j) + ph) + .4 * math.sin(x / W * 13 + ph * 2))) for x in range(0, W + 8, 8)]
        c.d.polygon([(0, H)] + pts + [(W, H)], fill=color)
    if title:
        c.text(title, .06, .16, .11, ink, maxw=.62)
    if sub:
        c.text(sub, .06, .29, .05, ink, maxw=.62)
    return c.done()


def blossom(w, h, ppm, seed, title='', sub='', ground=('#2c3b2c', '#8a5a63')):
    """庭園海報：散落的花葉與一只瓶子。原創示意畫，不是現場廣告。"""
    c = Card(w, h, '#000000', ppm)
    W, H = c.im.size
    rng = random.Random(seed)
    gradient(c.im, (0, 0, W, H), *ground)
    tones = ['#d98aa0', '#f0c3c9', '#7f9a55', '#4f6b3a', '#c0564f', '#e7d7a8', '#a9b86a']
    for i in range(2600):
        x, y = rng.random() * W, rng.random() ** .7 * H
        if abs(x / W - .62) < .13 and y > H * .12:
            continue
        s = H * rng.uniform(.006, .026)
        c.d.ellipse((x - s, y - s * .7, x + s, y + s * .7), fill=rng.choice(tones))
    bx, by = W * .62, H * .56
    gradient(c.im, (bx - W * .12, H * .1, bx + W * .12, H * .95), '#dfe6e6', '#a9b7b8')
    c.d.rounded_rectangle((bx - H * .12, by - H * .2, bx + H * .12, by + H * .26), H * .03, fill='#f4f7f7', outline='#7d8c8e', width=4)
    c.d.rectangle((bx - H * .045, by - H * .32, bx + H * .045, by - H * .2), fill='#30383a')
    c.d.rectangle((bx - H * .08, by - H * .02, bx + H * .08, by + H * .14), fill='#ffffff')
    c.d.rectangle((bx - W * .11, by + H * .26, bx + W * .11, H * .96), fill='#cfc4ae')
    c.text(title, .05, .4, .13, '#fff7ea', maxw=.42)
    c.text(sub, .05, .56, .06, '#fff7ea', maxw=.42)
    return c.done()


def city_night(w, h, ppm, seed, info=False):
    """夜景資訊螢幕。"""
    c = Card(w, h, '#0b1220', ppm)
    W, H = c.im.size
    rng = random.Random(seed)
    gradient(c.im, (0, 0, W, H * .62), '#2c4f8f', '#f0a27e')
    for depth, color in enumerate(['#6d6388', '#3b4468', '#18243f']):
        x = 0
        while x < W:
            bw = rng.uniform(.015, .05) * W
            top = H * (.6 - rng.random() ** 2 * (.42 - depth * .07))
            c.d.rectangle((x, top, x + bw, H * .63), fill=color)
            for _ in range(int(bw / 3)):
                wx, wy = rng.uniform(x, x + bw), rng.uniform(top, H * .62)
                c.d.rectangle((wx, wy, wx + 3, wy + 3), fill=rng.choice(['#ffdb98', '#ffc56e', '#b8d4ff']))
            x += bw * 1.02
    water = c.im.crop((0, 0, W, round(H * .62))).transpose(Image.FLIP_TOP_BOTTOM).resize((W, H - round(H * .62)))
    water = water.filter(ImageFilter.GaussianBlur(5)).point(lambda v: v * .6)
    c.im.paste(water, (0, round(H * .62)))
    return c.done()


def screen(w, h, ppm, bg, ink, accent, seed=1, head=None):
    """只有色塊和線條的資訊螢幕，不寫班次或票價。"""
    c = Card(w, h, bg, ppm)
    rng = random.Random(seed)
    c.rect(accent, 0, 0, 1, .2)
    if head:
        c.text(head, .04, .1, .13, '#ffffff', maxw=.9)
    else:
        c.rect(ink, .04, .07, .35, .06)
    for i in range(6):
        y = .29 + i * .112
        c.rect(ink, .04, y, rng.uniform(.12, .24), .05)
        c.rect(ink, .34, y, rng.uniform(.16, .36), .05)
        c.rect(accent, .82, y - .01, .13, .07)
    return c.done()


def shelf(w, h, ppm, rows, seed, back='#5b5148', tones=None):
    """擺滿商品的層架（無字示意）。"""
    c = Card(w, h, back, ppm)
    W, H = c.im.size
    rng = random.Random(seed)
    tones = tones or ['#e9e2d2', '#c23a2b', '#f0b429', '#1f5fa8', '#2f7d4c', '#f4f1ea', '#8a3f63', '#e07b39', '#4a2f27', '#b9d3df']
    rh = H / rows
    for r in range(rows):
        base = (r + 1) * rh - rh * .1
        gradient(c.im, (0, r * rh, W, r * rh + rh * .5), '#7d6f5f', back)
        x = W * .008
        while x < W * .99:
            tone_, n, bw = rng.choice(tones), rng.randint(2, 5), rng.uniform(.05, .11) * ppm * 2
            bh = rh * rng.uniform(.45, .74)
            for _ in range(n):
                if x + bw > W * .995:
                    break
                c.d.rectangle((x, base - bh, x + bw * .92, base), fill=tone_)
                c.d.rectangle((x + bw * .14, base - bh * .72, x + bw * .78, base - bh * .34), fill=rng.choice(['#ffffff', '#f7e9c8', '#20262e']))
                c.d.rectangle((x, base - bh, x + bw * .1, base), fill='#00000022' if False else '#ffffff')
                x += bw
            x += bw * .15
        c.d.rectangle((0, base, W, base + rh * .1), fill='#efe9dc')
        for k in range(int(w * 5)):
            tx = (k + .5) / int(w * 5 + 1) * W
            c.d.rectangle((tx, base + rh * .02, tx + ppm * .09, base + rh * .08), fill=rng.choice(['#ffffff', '#ffe05a', '#ffffff']))
    return c.done()


def pattern_boxes(w, h, ppm, seed):
    """攤位正面：白底密排的禮盒圖樣。"""
    c = Card(w, h, '#efece6', ppm)
    W, H = c.im.size
    rng = random.Random(seed)
    cols, rows = max(3, round(w / .16)), max(2, round(h / .2))
    pick = rng.sample(['#6b3f2b', '#8d2f2a', '#2f3e52', '#a8885a', '#3d5a45', '#c7b08a'], 3)
    for i in range(cols):
        for j in range(rows):
            x, y = (i + .5) / cols * W, (j + .5) / rows * H
            s = min(W / cols, H / rows) * .4
            c.d.rounded_rectangle((x - s, y - s, x + s, y + s), s * .2, fill=pick[(i + j) % 3])
            c.d.ellipse((x - s * .55, y - s * .55, x + s * .55, y + s * .55), fill='#e6d3b1')
            c.d.ellipse((x - s * .3, y - s * .3, x + s * .3, y + s * .3), fill=pick[(i + j + 1) % 3])
    return c.done()


def route_map(w, h, ppm, line):
    """路線示意：沒有站名，只表現看板的樣子。"""
    c = Card(w, h, '#eceae2', ppm)
    W, H = c.im.size
    c.d.polygon([(0, 0), (W * .5, 0), (W * .6, H * .4), (W * .35, H), (0, H)], fill='#bcd8e4')
    for color, pts in (('#8b8f94', ((.64, .08), (.68, .4), (.92, .5))), (line, ((.25, .64), (.45, .64), (.65, .4), (.68, .2), (.82, .1))), ('#c9a13a', ((.45, .64), (.5, .92)))):
        p = [(x * W, y * H) for x, y in pts]
        c.d.line(p, fill=color, width=round(H * .03), joint='curve')
        for x, y in p:
            r = H * .028
            c.d.ellipse((x - r, y - r, x + r, y + r), fill='#ffffff', outline=color, width=max(2, round(r * .4)))
    return c.done()


def notice(w, h, ppm, seed, head='お知らせ', tone_='#2c5a9a', photo=True):
    """告示海報：標題、示意列車和看不出內容的字行。原創示意，不抄現場告示。"""
    c = Card(w, h, '#f5f4ef', ppm)
    W, H = c.im.size
    rng = random.Random(seed)
    c.rect(tone_, 0, 0, 1, .17)
    c.text(head, .5, .09, .085, '#ffffff', 'c', .88)
    y = .22
    if photo:
        gradient(c.im, (.07 * W, y * H, .93 * W, (y + .3) * H), '#cfe4ee', '#eef0e4')
        c.d.rounded_rectangle((.16 * W, (y + .09) * H, 1.02 * W, (y + .25) * H), H * .05, fill=tone_)
        c.d.rectangle((.93 * W, y * H, W, (y + .3) * H), fill='#f5f4ef')
        for i in range(5):
            c.d.rectangle(((.3 + i * .12) * W, (y + .13) * H, (.38 + i * .12) * W, (y + .18) * H), fill='#eaf4f8')
        y += .35
    while y < .93:
        c.rect(tone_ if rng.random() < .2 else '#7d838a', .08, y, rng.uniform(.4, .84), .022)
        y += .048
    return c.done()


def digital_ticket(w, h, ppm):
    """黃底立牌：示意列車和手機。原創示意，不寫票價。"""
    c = Card(w, h, '#f7f5ee', ppm)
    W, H = c.im.size
    c.rect('#f3c62e', .05, .36, .9, .42, .02)
    c.text('Digital Ticket', .5, .09, .07, '#1d1d1f', 'c', .86)
    c.text('特急 デジタルきっぷ', .5, .19, .085, '#1d2f5c', 'c', .88)
    c.text('南海線', .5, .29, .05, '#5b6068', 'c')
    c.d.ellipse((.1 * W, .43 * H, .8 * W, .98 * H), fill='#1f3f86')
    c.d.rectangle((0, .78 * H, W, H), fill='#f7f5ee')
    c.d.ellipse((.28 * W, .47 * H, .58 * W, .64 * H), fill='#0d1a38')
    for x in (.2, .66):
        c.d.ellipse(((x - .035) * W, .67 * H, (x + .035) * W, .67 * H + .07 * W), fill='#fff1c4')
    c.rect('#22262c', .74, .42, .16, .26, .02)
    c.rect('#e8f1f4', .76, .445, .12, .2, .01)
    c.text('スマホで購入', .5, .85, .06, '#b3231d', 'c')
    c.rect('#8a8f95', .2, .92, .6, .02)
    return c.done()


def service(w, h, ppm):
    """運行情報螢幕：關西線示意，沒有即時資料。"""
    c = Card(w, h, '#eef3f7', ppm)
    W, H = c.im.size
    c.rect('#1450a3', 0, 0, .34, .24)
    c.text('関西線', .17, .12, .15, align='c', maxw=.3)
    c.text('運行情報', .38, .12, .11, '#1d3350')
    c.rect('#2f9d57', .74, .05, .22, .14, .02)
    c.text('平常運転', .85, .12, .075, align='c', maxw=.2)
    c.d.polygon([(.5 * W, .28 * H), (W, .28 * H), (W, .8 * H), (.62 * W, .8 * H)], fill='#cfe3ec')
    for color, pts in (('#1d6fb8', ((.1, .72), (.3, .6), (.52, .6), (.72, .42), (.92, .36))), ('#e08a2c', ((.52, .6), (.6, .74), (.86, .7))), ('#8b8f94', ((.3, .6), (.34, .36), (.6, .32)))):
        p = [(x * W, y * H) for x, y in pts]
        c.d.line(p, fill=color, width=round(H * .022), joint='curve')
        for x, y in p:
            r = H * .022
            c.d.ellipse((x - r, y - r, x + r, y + r), fill='#ffffff', outline=color, width=max(2, round(r * .4)))
    c.rect('#14202f', 0, .84, 1, .16)
    c.rect('#cfd6e6', .04, .9, .7, .04)
    return c.done()


def hang_sign(w, h, ppm, rows, bg=NAVY):
    c = Card(w, h, bg, ppm)
    for r in rows:
        c.text(*r[:4], *(r[4:]))
    return c.done()
