#!/usr/bin/env python3
"""Measure stills with the same colour figures as measure_reference.py (luma = linear luminance, saturation = HSV),
so a set can be tuned frame by frame against references/STYLE_SHEET.md before paying for a full render.
    python3 references/measure_still.py out/stills/*.png
Targets (the three reference Reels): luma mean 0.21, std 0.18, p2 0.012, p98 0.80; sat mean 0.38, p90 0.57."""
import sys
import numpy as np
from PIL import Image

TARGET = {"luma_mean": 0.21, "luma_std": 0.18, "luma_p2": 0.012, "luma_p98": 0.80, "sat_mean": 0.38, "sat_p90": 0.57}


def measure(path):
    a = np.asarray(Image.open(path).convert("RGB")).astype(np.float32)
    x = a / 255.0
    lin = np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
    lum = lin[..., 0] * 0.2126 + lin[..., 1] * 0.7152 + lin[..., 2] * 0.0722
    mn, mx = a.min(axis=2), a.max(axis=2)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    return {
        "luma_mean": lum.mean(), "luma_std": lum.std(), "luma_p2": np.percentile(lum, 2), "luma_p98": np.percentile(lum, 98),
        "sat_mean": sat.mean(), "sat_p90": np.percentile(sat, 90),
        "rgb": a.reshape(-1, 3).mean(axis=0),
    }


def main(paths):
    keys = list(TARGET)
    print(f"{'frame':28s} " + " ".join(f"{k:>9s}" for k in keys) + "   mean RGB")
    print(f"{'(target)':28s} " + " ".join(f"{TARGET[k]:9.3f}" for k in keys))
    for p in paths:
        m = measure(p)
        rgb = ",".join(str(int(v)) for v in m["rgb"])
        print(f"{p.split('/')[-1][:28]:28s} " + " ".join(f"{m[k]:9.3f}" for k in keys) + f"   {rgb}")


if __name__ == "__main__":
    main(sys.argv[1:])
