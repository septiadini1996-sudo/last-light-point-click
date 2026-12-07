#!/usr/bin/env python3
"""LAST LIGHT v4.1 — color grade toward the measured europa-nova/Jadewater palette.

Teal-family pixels are remapped along a VALUE RAMP IN RGB SPACE whose stops are
the measured palette itself: #265b51 and #317565 hold only the deep/binding
band, then the ramp lerps through muted sage and warm parchment (RGB lerp
desaturates naturally — no green blowout) up to the exact page creams
#ede7d8 -> #f6f0e2, where every lit surface lands. Warm pixels (skin, scarf,
brass, lamp glow, book pages) are never touched, so composition, staging and
characters do not move at all.
"""
import sys
import numpy as np
from PIL import Image

STOPS_V = np.array([0.00, 0.13, 0.20, 0.25, 0.30, 0.36, 0.43, 0.50, 0.58, 1.00])
STOPS_RGB = np.array([
    [8, 22, 19],       # night floor (family shade)
    [29, 70, 62],      # deep teal shade
    [38, 91, 81],      # #265b51 exact — shadow/depth only
    [49, 117, 101],    # #317565 exact — narrow binding band
    [104, 112, 96],    # desaturated sage-grey (brief transition)
    [158, 150, 124],   # warm tan — lit stone/paper midtone
    [214, 206, 182],   # light parchment
    [237, 231, 216],   # #ede7d8 exact
    [246, 240, 226],   # #f6f0e2 exact
    [246, 240, 226],
], dtype=float)


def rgb_to_hsv(arr):
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    mx = arr.max(2)
    mn = arr.min(2)
    d = mx - mn
    hue = np.zeros_like(mx)
    m = d > 1e-6
    safe = np.where(d == 0, 1, d)
    idx = m & (mx == r)
    hue[idx] = (((g - b) / safe) % 6)[idx]
    idx = m & (mx == g)
    hue[idx] = (((b - r) / safe) + 2)[idx]
    idx = m & (mx == b)
    hue[idx] = (((r - g) / safe) + 4)[idx]
    hue *= 60
    sat = np.where(mx > 0, d / np.maximum(mx, 1e-9), 0)
    return hue, sat, mx


def grade(path_in, path_out):
    im = Image.open(path_in).convert('RGB')
    arr = np.asarray(im, dtype=float) / 255.0
    hue, sat, val = rgb_to_hsv(arr)
    mask = ((hue >= 140) & (hue <= 240) & (sat > 0.08)) | \
           ((hue >= 140) & (hue <= 240) & (val > 0.72))
    out = arr.copy()
    v = val[mask]
    for ch in range(3):
        out[..., ch][mask] = np.interp(v, STOPS_V, STOPS_RGB[:, ch]) / 255.0
    Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(path_out, quality=92)


if __name__ == '__main__':
    for p in sys.argv[1:]:
        grade(p, p)
        print('graded', p)
