#!/usr/bin/env python3
"""Measure a reference short frame by frame at 30 fps: colour, cuts, camera motion, caption band.

    python3 references/measure_reference.py <video.mp4> <name>

Run it on a reference AND on your own render, and compare the two: that comparison is the style sheet.
The reference videos themselves are private study material — never commit, upload or republish them.

KNOWN LIMIT: the camera figure is a whole-frame block match with a small scale search. It reads pans and orbits
well, and UNDER-READS a straight dolly (the motion is radial, not a shift). For your own shots trust
`checkers/camera_check.ts`, which measures the camera path analytically instead of guessing it from pixels.

Numbers, not adjectives. Everything is measured on the picture with the caption band masked out, because the
captions are white with a dark outline and would skew every statistic.
"""
import json
import subprocess
import sys

import numpy as np

W, H = 270, 480          # working size for colour and motion (keeps the 9:16 shape)
FPS = 30


def frames(path, w=W, h=H):
    """every frame of the file at its own rate, as uint8 RGB, w x h"""
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-vf", f"scale={w}:{h}", "-r", str(FPS), "-"]
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE, bufsize=10 ** 8)
    n = w * h * 3
    while True:
        buf = p.stdout.read(n)
        if len(buf) < n:
            break
        yield np.frombuffer(buf, np.uint8).reshape(h, w, 3)
    p.stdout.close()
    p.wait()


def srgb_to_lin(x):
    x = x / 255.0
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def caption_band_rows(RW):
    """Rows the captions live on. A caption row has near-white pixels in MOST frames (the caption is always on)
    AND their amount flickers as the word changes. Scene brightness is rarely both. RW: frames x rows."""
    present = (RW > 0.004).mean(axis=0)     # how often this row carries near-white pixels at all
    flicker = RW.std(axis=0)
    lo, hi = int(0.50 * H), int(0.88 * H)
    score = np.zeros(H)
    score[lo:hi] = present[lo:hi] * flicker[lo:hi]
    if score.max() < 1e-6:
        return None
    on = np.where(score > score.max() * 0.30)[0]
    if not len(on):
        return None
    # keep the run containing the peak, so one bright scene element elsewhere does not widen the band
    pk = int(score.argmax())
    y0 = y1 = pk
    while y0 - 1 in on:
        y0 -= 1
    while y1 + 1 in on:
        y1 += 1
    return (y0 / H, (y1 + 1) / H)


def main(path, name):
    print(f"decoding {name} …", file=sys.stderr)
    # PASS 1 (streaming, nothing kept but per-frame scalars and small per-row arrays)
    rows_white = []          # per frame: share of near-white pixels per row (for the caption band)
    small = []               # per frame: a tiny grey thumbnail, for cuts and camera motion
    lum_stats, sat_stats, tops, bots = [], [], [], []
    for a in frames(path):
        mn3, mx3 = a.min(axis=2), a.max(axis=2)
        rows_white.append((mn3 > 200).mean(axis=1))
        lin = srgb_to_lin(a.astype(np.float32))
        lum = lin[..., 0] * 0.2126 + lin[..., 1] * 0.7152 + lin[..., 2] * 0.0722
        sat = np.where(mx3 > 0, (mx3.astype(np.float32) - mn3) / np.maximum(mx3, 1), 0)
        lum_stats.append(lum)
        sat_stats.append(sat)
        small.append(lum.astype(np.float32))
        tops.append(a[: H // 8].reshape(-1, 3).mean(axis=0))
        bots.append(a[int(H * 0.78):].reshape(-1, 3).mean(axis=0))
    N = len(small)
    print(f"  {N} frames ({N / FPS:.1f} s)", file=sys.stderr)

    RW = np.stack(rows_white)
    band = caption_band_rows(RW)
    mask = np.ones((H, W), bool)
    if band:
        y0, y1 = int(band[0] * H) - 4, int(band[1] * H) + 4
        mask[max(0, y0):min(H, y1)] = False

    lum = np.stack(lum_stats); del lum_stats
    sat = np.stack(sat_stats); del sat_stats
    lm = lum[:, mask]
    sm = sat[:, mask]
    stats = {
        "frames": N, "seconds": round(N / FPS, 2),
        "luma_mean": round(float(np.median(lm.mean(axis=1))), 3),
        "luma_std": round(float(np.median(lm.std(axis=1))), 3),
        "luma_p2": round(float(np.median(np.percentile(lm, 2, axis=1))), 3),
        "luma_p98": round(float(np.median(np.percentile(lm, 98, axis=1))), 3),
        "sat_mean": round(float(np.median(sm.mean(axis=1))), 3),
        "sat_p90": round(float(np.median(np.percentile(sm, 90, axis=1))), 3),
        "caption_band": [round(band[0], 3), round(band[1], 3)] if band else None,
    }

    # ---- cuts: the frame-to-frame change of the masked picture ----
    g = lum[:, mask]
    d = np.abs(np.diff(g, axis=0)).mean(axis=1)
    med = float(np.median(d))
    thr = max(med * 6, 0.035)
    cuts = (np.where(d > thr)[0] + 1).tolist()
    # a cut followed within 2 frames by another is one event (a flash)
    merged = []
    for c in cuts:
        if not merged or c - merged[-1] > 3:
            merged.append(c)
    stats["cuts"] = len(merged)
    stats["cuts_per_min"] = round(len(merged) * 60 / (N / FPS), 1)
    stats["cut_frames"] = merged[:80]
    # shot lengths
    bounds = [0] + merged + [N]
    lens = [round((bounds[i + 1] - bounds[i]) / FPS, 2) for i in range(len(bounds) - 1)]
    stats["shot_seconds_median"] = round(float(np.median(lens)), 2)
    stats["shot_seconds_min"] = round(float(np.min(lens)), 2)
    stats["shot_seconds_max"] = round(float(np.max(lens)), 2)

    # ---- camera motion: shift that best lines one frame up with the next (whole-frame, +-6 px at 270x480) ----
    step = 1
    sh = []
    gg = lum[:, 40:H - 60, 20:W - 20]
    for i in range(0, N - step, step):
        if any(abs(i + step - c) < 3 for c in merged):
            continue
        a, b = gg[i], gg[i + step]
        best, bv = (0, 0), 1e9
        for dy in range(-5, 6, 1):
            for dx in range(-5, 6, 1):
                aa = a[max(0, dy):a.shape[0] + min(0, dy), max(0, dx):a.shape[1] + min(0, dx)]
                bb = b[max(0, -dy):b.shape[0] + min(0, -dy), max(0, -dx):b.shape[1] + min(0, -dx)]
                v = float(np.abs(aa - bb).mean())
                if v < bv:
                    bv, best = v, (dy, dx)
        # A whole-frame TRANSLATION search reports 0 for a pure dolly or zoom, because the motion is radial.
        # Measure that separately: how much the picture grows between the two frames, as px of travel at the
        # edge of the frame. Without this a camera that only pushes in measures as a camera that never moves.
        h0, w0 = a.shape
        cy, cx = h0 / 2, w0 / 2
        zbest, zv = 1.0, 1e9
        for z in (0.990, 0.995, 1.0, 1.005, 1.010):
            if z == 1.0:
                v = float(np.abs(a - b).mean())
            else:
                ys = np.clip((np.arange(h0) - cy) * z + cy, 0, h0 - 1).astype(np.int32)
                xs = np.clip((np.arange(w0) - cx) * z + cx, 0, w0 - 1).astype(np.int32)
                v = float(np.abs(a[ys][:, xs] - b).mean())
            if v < zv:
                zv, zbest = v, z
        radial = abs(zbest - 1.0) * (h0 / 2)
        sh.append(max(np.hypot(*best), radial) / step)
    sh = np.array(sh) if sh else np.array([0.0])
    # report in px per frame of a 1280-high frame, which is how the style bibles quote it
    k = 1280 / H
    stats["cam_px_per_frame_median"] = round(float(np.median(sh) * k), 2)
    stats["cam_px_per_frame_p90"] = round(float(np.percentile(sh, 90) * k), 2)
    stats["cam_still_pct"] = round(float((sh * k < 0.5).mean() * 100), 1)

    # ---- sky / ground split: the colour of the top eighth and the bottom quarter ----
    top = np.stack(tops)
    bot = np.stack(bots)
    stats["top_rgb_median"] = [int(v) for v in np.median(top, axis=0)]
    stats["bottom_rgb_median"] = [int(v) for v in np.median(bot, axis=0)]

    print(json.dumps({name: stats}, indent=1))
    return stats


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
