#!/usr/bin/env python3
"""Render cover / detail / mobile showcase PNGs for the roast line (offline, PIL only)."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(ROOT, "screenshots")
os.makedirs(OUT, exist_ok=True)

SERIF = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
SERIF_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
MONO_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"

BG = (20, 16, 12)
PANEL = (29, 23, 16)
GOLD = (255, 207, 92)
CREAM = (245, 234, 214)
CORAL = (255, 138, 122)
MUTED = (185, 166, 132)
BORDER = (107, 86, 54)

LINE_PARTS = [
    ("JavaScript's type system", GOLD, True),
    (" only throws an error when a customer screenshots ", CREAM, False),
    ('"Hi undefined, your total is $NaN."', CORAL, True),
]


def wrap(draw, parts, font, max_w):
    """Wrap rich parts into lines of (text, color, bold) runs."""
    words = []
    for text, color, bold in parts:
        for w in text.split(" "):
            words.append((w, color, bold))
    lines, cur, cur_w = [], [], 0
    space_w = draw.textlength(" ", font=font)
    for w, color, bold in words:
        ww = draw.textlength(w, font=font)
        add = ww if not cur else space_w + ww
        if cur and cur_w + add > max_w:
            lines.append(cur)
            cur, cur_w = [(w, color, bold)], ww
        else:
            cur.append((w, color, bold))
            cur_w += add
    if cur:
        lines.append(cur)
    return lines


def draw_wrapped(draw, lines, font, x, y, line_h, max_w):
    space_w = draw.textlength(" ", font=font)
    for line in lines:
        total = sum(draw.textlength(w, font=font) for w, _, _ in line)
        total += space_w * (len(line) - 1)
        cx = x + (max_w - total) / 2
        for w, color, _ in line:
            draw.text((cx, y), w, font=font, fill=color)
            cx += draw.textlength(w, font=font) + space_w
        y += line_h
    return y


def stage_base(w, h, margin=36):
    img = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(img, "RGBA")
    # spotlight glow
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([w * 0.15, -h * 0.45, w * 0.85, h * 0.45], fill=(255, 196, 66, 38))
    img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([margin, margin, w - margin, h - margin], radius=14,
                        fill=PANEL, outline=BORDER, width=2)
    return img, d


def draw_mic(d, cx, y, s=1.0):
    """Simple line-drawn stage microphone (no emoji font needed)."""
    hw, hh = int(26 * s), int(62 * s)
    d.rounded_rectangle([cx - hw, y, cx + hw, y + hh], radius=int(26 * s),
                        outline=GOLD, width=3)
    for i in (1, 2, 3):
        ly = y + int(hh * i / 4)
        d.line([(cx - hw + 4, ly), (cx + hw - 4, ly)], fill=GOLD, width=2)
    d.line([(cx, y + hh), (cx, y + hh + int(26 * s))], fill=GOLD, width=3)
    d.arc([cx - int(34 * s), y + hh - int(8 * s), cx + int(34 * s),
           y + hh + int(44 * s)], start=0, end=180, fill=GOLD, width=3)
    d.line([(cx - int(30 * s), y + hh + int(46 * s)),
            (cx + int(30 * s), y + hh + int(46 * s))], fill=GOLD, width=3)


def cover():
    w, h = 1280, 720
    img, d = stage_base(w, h)
    f_kick = ImageFont.truetype(MONO_BOLD, 22)
    f_line = ImageFont.truetype(SERIF, 44)
    f_meta = ImageFont.truetype(MONO, 20)
    f_chip = ImageFont.truetype(MONO, 18)
    y = 96
    kick = "ONE-LINE LANGUAGE ROAST"
    d.text(((w - d.textlength(kick, font=f_kick)) / 2, y), kick, font=f_kick, fill=GOLD)
    y += 60
    draw_mic(d, w // 2, y)
    y += 108
    lines = wrap(d, LINE_PARTS, f_line, w - 220)
    y = draw_wrapped(d, lines, f_line, 110, y, 56, w - 220)
    y += 20
    d.line([(w / 2 - 36, y), (w / 2 + 36, y)], fill=GOLD, width=4)
    y += 24
    meta = "109 characters  ·  one line  ·  no trailing newline"
    d.text(((w - d.textlength(meta, font=f_meta)) / 2, y), meta, font=f_meta, fill=MUTED)
    y += 40
    chips = ["target: JavaScript", "gate: 1-160 chars", "make.fun bounty"]
    widths = [d.textlength(c, font=f_chip) + 28 for c in chips]
    x = (w - sum(widths) - 20 * (len(chips) - 1)) / 2
    for c, cw in zip(chips, widths):
        d.rounded_rectangle([x, y, x + cw, y + 38], radius=19, outline=BORDER, width=2)
        d.text((x + 14, y + 9), c, font=f_chip, fill=(216, 196, 154))
        x += cw + 20
    img.save(os.path.join(OUT, "cover.png"))


def detail():
    w, h = 1280, 720
    img, d = stage_base(w, h)
    f_kick = ImageFont.truetype(MONO_BOLD, 20)
    f_line = ImageFont.truetype(SERIF, 46)
    f_note = ImageFont.truetype(SERIF_REG, 26)
    f_meta = ImageFont.truetype(MONO, 18)
    y = 96
    kick = "THE LINE, UP CLOSE"
    d.text(((w - d.textlength(kick, font=f_kick)) / 2, y), kick, font=f_kick, fill=GOLD)
    y += 64
    lines = wrap(d, LINE_PARTS, f_line, w - 200)
    y = draw_wrapped(d, lines, f_line, 100, y, 60, w - 200)
    y += 40
    d.line([(w / 2 - 36, y), (w / 2 + 36, y)], fill=GOLD, width=4)
    y += 34
    note = "The type system never complains — until a customer screenshots the receipt."
    d.text(((w - d.textlength(note, font=f_note)) / 2, y), note, font=f_note, fill=CREAM)
    y += 48
    note2 = "undefined greets you. NaN totals the bill."
    d.text(((w - d.textlength(note2, font=f_note)) / 2, y), note2, font=f_note, fill=CREAM)
    y += 66
    meta = "node main.ts  ->  /output/entry.txt  ·  node test.mjs  ->  17 tests"
    d.text(((w - d.textlength(meta, font=f_meta)) / 2, y), meta, font=f_meta, fill=MUTED)
    img.save(os.path.join(OUT, "detail.png"))


def mobile():
    w, h = 800, 1100
    img, d = stage_base(w, h, margin=28)
    f_kick = ImageFont.truetype(MONO_BOLD, 20)
    f_line = ImageFont.truetype(SERIF, 44)
    f_meta = ImageFont.truetype(MONO, 18)
    y = 120
    kick = "ONE-LINE LANGUAGE ROAST"
    d.text(((w - d.textlength(kick, font=f_kick)) / 2, y), kick, font=f_kick, fill=GOLD)
    y += 70
    draw_mic(d, w // 2, y, s=0.9)
    y += 100
    lines = wrap(d, LINE_PARTS, f_line, w - 140)
    y = draw_wrapped(d, lines, f_line, 70, y, 58, w - 140)
    y += 40
    d.line([(w / 2 - 36, y), (w / 2 + 36, y)], fill=GOLD, width=4)
    y += 34
    meta = "109 characters · one line"
    d.text(((w - d.textlength(meta, font=f_meta)) / 2, y), meta, font=f_meta, fill=MUTED)
    y += 44
    meta2 = "make.fun bounty · $2 in USDC"
    d.text(((w - d.textlength(meta2, font=f_meta)) / 2, y), meta2, font=f_meta, fill=MUTED)
    img.save(os.path.join(OUT, "mobile.png"))


cover()
detail()
mobile()
print("rendered cover.png, detail.png, mobile.png")
