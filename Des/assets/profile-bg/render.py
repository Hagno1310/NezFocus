import random, sys, os
from PIL import Image, ImageDraw

W, H, C = 1170, 384, 12  # 390x128 dp at 3x, one cell = 4 dp
COLS, ROWS = W // C + 1, H // C
DARK = ["#24345E", "#2A2F5C", "#1F3A4F", "#33304F", "#2C3A55", "#1E3348"]
LIGHT = ["#DCE6FB", "#E1E0F7", "#D6E9EE", "#E7E1F0", "#DDE3EE", "#D5E6F2"]
TOWARD = {"dark": "#C9D6FF", "light": "#2B3257"}


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, k):
    return tuple(round(x + (y - x) * k) for x, y in zip(a, b))


def render(base_hex, theme, seed, out):
    rnd = random.Random(seed)
    base, to = rgb(base_hex), rgb(TOWARD[theme])
    s = 1.0 if theme == "dark" else 0.8  # light theme needs less push to read
    tint = lambda k: mix(base, to, k * s)
    img = Image.new("RGB", (W, H), base)
    d = ImageDraw.Draw(img)
    cell = lambda x, y, col: d.rectangle([x * C, y * C, x * C + C - 1, y * C + C - 1], fill=col)

    # Quiet zone: the avatar sits over the bottom-left (x < 100 dp, y > 60 dp).
    quiet = lambda x, y: x < 26 and y > 13

    # Terrain: three terraced ridges built from a few hills, rising from the middle to the right.
    import math
    start = COLS * 0.40
    smooth = lambda t: 0 if t <= 0 else 1 if t >= 1 else t * t * (3 - 2 * t)
    hills = [(rnd.uniform(0.55, 0.98) * COLS, rnd.uniform(9, 17), rnd.uniform(6, 14)) for _ in range(rnd.choice([2, 3]))]
    raw = lambda x, lift: (sum(a * math.exp(-((x - c) / w) ** 2) for c, a, w in hills) + 6 + lift) * smooth((x - start) / (COLS * 0.35))
    # Keep at least 9 rows of sky above the highest ridge, so the route and its checkpoints stay inside.
    scale = min(1.0, (ROWS - 9) / max(raw(x, 8) for x in range(COLS)))
    height = lambda x, lift: raw(x, lift) * scale
    ridges = []
    for k, lift, shift in [(0.07, 8, 0), (0.11, 3, 5), (0.15, -2, 10)]:
        h = []
        for x in range(COLS):
            v = height(x - shift, lift)
            v = 2 * round(v / 2)  # terraces: two cells per step
            h.append(ROWS - max(0, int(v)))
        ridges.append(h)
        for x in range(COLS):
            for yy in range(h[x], ROWS):
                if not quiet(x, yy):
                    cell(x, yy, tint(k))

    # Stars: sparse single cells in the open sky, thinner toward the left.
    for _ in range(46):
        x, y = rnd.randrange(COLS), rnd.randrange(ROWS - 4)
        if y < ridges[0][x] - 2 and not quiet(x, y) and rnd.random() < 0.25 + 0.75 * x / COLS:
            cell(x, y, tint(0.16 if rnd.random() < 0.8 else 0.26))

    # Route: a dotted path that follows the middle ridge, one dot every other cell.
    route = []
    for x in range(int(COLS * 0.5), COLS - 3):
        y = min(ridges[1][x] - 2, ROWS - 3)
        if route and abs(y - route[-1][1]) > 1:
            step = 1 if y > route[-1][1] else -1
            for yy in range(route[-1][1] + step, y, step):
                route.append((route[-1][0], yy))
        route.append((x, y))
    # Checkpoints sit on the route; the last one is the goal, filled. Dots keep clear of the rings.
    picks = [route[len(route) // 5], route[len(route) // 2], route[-4]]
    near = lambda x, y: any(abs(x - px) <= 2 and abs(y - py) <= 2 for px, py in picks)
    for i, (x, y) in enumerate(route[:-3]):  # the route ends at the goal
        if i % 2 == 0 and not near(x, y):
            cell(x, y, tint(0.34))
    for n, (x, y) in enumerate(picks):
        ring = tint(0.42)
        for dx in range(-1, 2):
            for dy in range(-1, 2):
                if (dx, dy) != (0, 0):
                    cell(x + dx, y + dy, ring)
        cell(x, y, ring if n == 2 else base)
    img.save(out, optimize=True)


if __name__ == "__main__":
    outdir = sys.argv[1]
    os.makedirs(outdir, exist_ok=True)
    tiles = []
    for theme, tones in (("dark", DARK), ("light", LIGHT)):
        for i, t in enumerate(tones):
            p = os.path.join(outdir, f"profile-bg-{i + 1}-{theme}.png")
            render(t, theme, 1000 + i * 7, p)
            tiles.append(p)
    sheet = Image.new("RGB", (W * 2 + 30, (H + 30) * 6 + 30), "#0B0F1E")
    for idx, p in enumerate(tiles):
        col, row = idx // 6, idx % 6
        sheet.paste(Image.open(p), (10 + col * (W + 10), 30 + row * (H + 30)))
    sheet.save(os.path.join(outdir, "contact-sheet.png"))
