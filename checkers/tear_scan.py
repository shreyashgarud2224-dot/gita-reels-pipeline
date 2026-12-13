#!/usr/bin/env python3
"""Find TORN frames in a render: frames where the picture is drawn twice, split by a hard horizontal seam.

Remotion renders frames in several headless browser tabs at once (`--concurrency`). With a three.js scene in the
canvas, a frame caught mid-redraw comes out with the top of the picture repeated lower down, split by a seam. It
is easy to miss when scrubbing and obvious once the Reel is posted.

    python3 checkers/tear_scan.py out/testbed.mp4 out/tear --step 1

Reports every frame whose top band reappears further down the frame AND that has a hard horizontal seam there.
Exit code 0 = clean, 1 = torn frames found. It only warns: re-render with --concurrency=1.
"""
import argparse
import os
import subprocess
import sys

import numpy as np
from PIL import Image


def frames(video, outdir, step):
    os.makedirs(outdir, exist_ok=True)
    n = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_frames",
                        "-show_entries", "stream=nb_read_frames", "-of", "csv=p=0", video],
                       capture_output=True, text=True, check=True).stdout.strip()
    total = int(n.split(",")[0].strip() or 0)
    pat = os.path.join(outdir, "f%06d.png")
    subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"select=not(mod(n\\,{step}))",
                    "-vsync", "0", "-y", pat], check=True)
    return total


def main() -> int:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("video")
    p.add_argument("outdir")
    p.add_argument("--step", type=int, default=1, help="check every Nth frame (1 = every frame)")
    p.add_argument("--band", type=int, default=60, help="height of the band compared, in px")
    p.add_argument("--match", type=float, default=4.0, help="a repeat this similar counts (mean grey levels)")
    p.add_argument("--seam", type=float, default=18.0, help="a row-to-row jump this big counts as a seam")
    p.add_argument("--keep", action="store_true", help="keep the extracted frames")
    a = p.parse_args()

    total = frames(a.video, a.outdir, a.step)
    files = sorted(f for f in os.listdir(a.outdir) if f.endswith(".png"))
    torn = []
    for i, fn in enumerate(files):
        path = os.path.join(a.outdir, fn)
        g = np.asarray(Image.open(path).convert("L"), dtype=np.float32)
        h = g.shape[0]
        band = g[0:a.band]
        rows = np.abs(np.diff(g, axis=0)).mean(axis=1)
        best, best_y = 1e9, -1
        for y in range(int(h * 0.30), h - a.band, 2):
            d = float(np.abs(g[y:y + a.band] - band).mean())
            if d < best:
                best, best_y = d, y
        # a repeat alone is not enough (a plain wall repeats): it must sit under a hard seam
        seam = float(rows[max(0, best_y - 2):best_y + 2].max()) if best_y > 0 else 0.0
        if best < a.match and seam > a.seam:
            torn.append((i * a.step, best_y, round(best, 2), round(seam, 1)))
        if not a.keep:
            os.remove(path)

    print(f"TEAR SCAN: {len(files)} of {total} frames checked (every {a.step})")
    for f, y, m, s in torn:
        print(f"  TORN f{f}: the top {a.band} px reappear at row {y} (match {m}, seam {s})")
    print(f"\nTEAR RESULT: {'FAIL — re-render with --concurrency=1' if torn else 'PASS'}")
    return 1 if torn else 0


if __name__ == "__main__":
    raise SystemExit(main())
