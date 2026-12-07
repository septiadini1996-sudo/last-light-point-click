#!/usr/bin/env python3
"""Hue-share measurement: sage (60-95 deg), cream (28-58, v>0.60), teal (168-192)."""
import sys, glob
import numpy as np
from PIL import Image

def hsv(arr):
    a = arr.astype(float) / 255.0
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = a.max(2); mn = a.min(2); d = mx - mn
    hue = np.zeros_like(mx); m = d > 1e-6; safe = np.where(d == 0, 1, d)
    i = m & (mx == r); hue[i] = (((g - b) / safe) % 6)[i]
    i = m & (mx == g); hue[i] = (((b - r) / safe) + 2)[i]
    i = m & (mx == b); hue[i] = (((r - g) / safe) + 4)[i]
    hue *= 60
    sat = np.where(mx > 0, d / np.maximum(mx, 1e-9), 0)
    return hue, sat, mx

def shares(path, region=None):
    im = Image.open(path).convert('RGB')
    arr = np.asarray(im)
    if region:
        y0, y1 = region
        arr = arr[int(y0 * arr.shape[0]):int(y1 * arr.shape[0])]
    hue, sat, val = hsv(arr)
    n = hue.size
    sage = ((hue >= 60) & (hue <= 95) & (sat >= 0.10)).sum() / n * 100
    cream = ((hue >= 28) & (hue <= 58) & (val > 0.60)).sum() / n * 100
    teal = ((hue >= 168) & (hue <= 192) & (sat >= 0.10)).sum() / n * 100
    return sage, cream, teal

if __name__ == '__main__':
    for p in sys.argv[1:]:
        s, c, t = shares(p)
        print(f"{p}: sage {s:.2f}%  cream {c:.2f}%  teal {t:.2f}%")
