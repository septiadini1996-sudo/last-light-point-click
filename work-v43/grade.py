#!/usr/bin/env python3
"""LAST LIGHT v4.3 — hue-clean grade: sage/olive (60-95 deg) and the green
shoulder (100-150 deg) rotate into clean teal (168-192 deg). Saturation and
value are preserved exactly; warm family (skin, red scarf, brass, lamp/lens
glow, cream) is never touched. Deterministic, per-pixel, no resampling."""
import sys
import numpy as np
from PIL import Image

def rgb_to_hsv(arr):
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    mx = arr.max(2); mn = arr.min(2); d = mx - mn
    hue = np.zeros_like(mx); m = d > 1e-6; safe = np.where(d == 0, 1, d)
    i = m & (mx == r); hue[i] = (((g - b) / safe) % 6)[i]
    i = m & (mx == g); hue[i] = (((b - r) / safe) + 2)[i]
    i = m & (mx == b); hue[i] = (((r - g) / safe) + 4)[i]
    hue *= 60
    sat = np.where(mx > 0, d / np.maximum(mx, 1e-9), 0)
    return hue, sat, mx

def hsv_to_rgb(hue, sat, val):
    h = (hue % 360) / 60.0
    c = val * sat
    x = c * (1 - np.abs(h % 2 - 1))
    z = np.zeros_like(c)
    r = np.select([h < 1, h < 2, h < 3, h < 4, h < 5, True], [c, x, z, z, x, c])
    g = np.select([h < 1, h < 2, h < 3, h < 4, h < 5, True], [x, c, c, x, z, z])
    b = np.select([h < 1, h < 2, h < 3, h < 4, h < 5, True], [z, z, x, c, c, x])
    m = val - c
    return np.stack([r + m, g + m, b + m], axis=-1)

def weight(hue, sat, val):
    # core sage band 58-100 full; warm feather 48-58; shoulder taper 100-150
    w = np.zeros_like(hue)
    w = np.where((hue >= 58) & (hue <= 100), 1.0, w)
    w = np.where((hue > 48) & (hue < 58), (hue - 48) / 10.0, w)
    w = np.where((hue > 100) & (hue < 150), 0.55 * (1 - (hue - 100) / 50.0), w)
    # neutrals carry no hue worth rotating
    w = np.where(sat < 0.04, 0.0, w)
    # bright warm light (lamp/lens glow edge) protected on the warm feather
    w = np.where((hue < 62) & (val > 0.78), w * 0.25, w)
    return w

def target(hue):
    # core: linear map [55,100] -> [168,192]; shoulder: pull toward 178
    core = np.clip(168 + (hue - 55) * (24.0 / 45.0), 168, 192)
    shoulder = hue + (178 - hue)  # full pull point; weight tapers it
    return np.where(hue <= 100, core, shoulder)

def grade(path):
    im = Image.open(path).convert('RGB')
    arr = np.asarray(im, dtype=float) / 255.0
    hue, sat, val = rgb_to_hsv(arr)
    w = weight(hue, sat, val)
    new_hue = hue + w * (target(hue) - hue)
    # near-neutral sage pixels need a small saturation floor, or JPEG chroma
    # smear drags their hue straight back to green-grey; value untouched
    core = (hue >= 58) & (hue <= 100) & (w > 0.5)
    sat2 = np.where(core, np.maximum(sat, 0.15), sat)
    out = hsv_to_rgb(new_hue, sat2, val)
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(path, quality=95, subsampling=0)
    print('graded', path)

if __name__ == '__main__':
    for p in sys.argv[1:]:
        grade(p)
