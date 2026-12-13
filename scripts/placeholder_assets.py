"""Generate stand-in Poly Haven assets so the pipeline renders with no network.
Not for final renders: real CC0 files come from `npm run fetch-assets`."""
import os, struct, sys, math, random
from PIL import Image
import numpy as np

out = sys.argv[1]
os.makedirs(os.path.join(out, "tex"), exist_ok=True)
os.makedirs(os.path.join(out, "sky"), exist_ok=True)

# ---- linen-ish textures (1k) ----
rng = np.random.default_rng(7)
n = 1024
weave = (np.sin(np.arange(n) * math.pi / 2)[None, :] * 0.5 +
         np.sin(np.arange(n) * math.pi / 2)[:, None] * 0.5)
grain = rng.normal(0, 0.05, (n, n))
base = np.clip(0.72 + weave * 0.05 + grain, 0, 1)
Image.fromarray((np.dstack([base * 0.93, base * 0.89, base * 0.80]) * 255).astype(np.uint8)
                ).save(os.path.join(out, "tex/rough_linen_col_1k.jpg"), quality=90)
# normal map (GL, +Y up): slope from the weave
gy, gx = np.gradient(weave * 0.5 + grain)
nz = np.ones_like(gx)
ln = np.sqrt(gx**2 + gy**2 + nz**2)
Image.fromarray((np.dstack([(-gx/ln*0.5+0.5), (gy/ln*0.5+0.5), (nz/ln*0.5+0.5)]) * 255
                 ).astype(np.uint8)).save(os.path.join(out, "tex/rough_linen_nor_1k.jpg"), quality=90)
Image.fromarray((np.clip(0.82 + grain * 2, 0, 1) * 255).astype(np.uint8)
                ).convert("RGB").save(os.path.join(out, "tex/rough_linen_rough_1k.jpg"), quality=90)

def write_hdr(path, rgb):
    """Radiance .hdr, flat (non-RLE) RGBE scanlines: three's RGBELoader reads these."""
    h, w, _ = rgb.shape
    m = np.maximum.reduce(rgb, axis=2)
    e = np.zeros_like(m, dtype=np.int32)
    nz = m > 1e-32
    frac, expo = np.frexp(m, out=(np.zeros_like(m), np.zeros_like(e)))
    e[nz] = expo[nz]
    scale = np.where(nz, np.ldexp(256.0, -e, dtype=np.float64) if False else (256.0 / np.ldexp(1.0, e)), 0.0)
    rgbe = np.zeros((h, w, 4), dtype=np.uint8)
    rgbe[..., :3] = np.clip(rgb * scale[..., None], 0, 255).astype(np.uint8)
    rgbe[..., 3] = np.clip(e + 128, 0, 255).astype(np.uint8)
    with open(path, "wb") as f:
        f.write(b"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n")
        f.write(f"-Y {h} +X {w}\n".encode())
        f.write(rgbe.tobytes())

def sky(w, h, top, horizon, ground, sun_el, sun_az, sun_rgb, sun_i):
    """Equirectangular gradient sky with one soft sun disc."""
    yy = (np.arange(h) + 0.5) / h            # 0 = up
    xx = (np.arange(w) + 0.5) / w
    theta = yy * math.pi                      # polar angle from +Y
    phi = xx * 2 * math.pi - math.pi
    T, P = np.meshgrid(theta, phi, indexing="ij")
    up = np.cos(T)                            # +1 zenith, -1 nadir
    img = np.zeros((h, w, 3), dtype=np.float64)
    t = np.clip(up, 0, 1) ** 0.6
    for c in range(3):
        img[..., c] = np.where(up >= 0, horizon[c] + (top[c] - horizon[c]) * t,
                               horizon[c] + (ground[c] - horizon[c]) * np.clip(-up * 2.2, 0, 1))
    # sun
    st, sp = math.radians(90 - sun_el), math.radians(sun_az)
    cosang = (np.sin(T) * np.cos(P) * math.sin(st) * math.cos(sp)
              + np.sin(T) * np.sin(P) * math.sin(st) * math.sin(sp)
              + np.cos(T) * math.cos(st))
    ang = np.arccos(np.clip(cosang, -1, 1))
    disc = np.exp(-(ang / math.radians(3.0)) ** 2) * sun_i
    glow = np.exp(-(ang / math.radians(26.0)) ** 2) * sun_i * 0.08
    for c in range(3):
        img[..., c] += (disc + glow) * sun_rgb[c]
    return img

W, H = 2048, 1024
write_hdr(os.path.join(out, "sky/kloppenheim_06_puresky_2k.hdr"),
          sky(W, H, (0.22, 0.42, 0.95), (0.78, 0.86, 0.98), (0.30, 0.30, 0.31), 48, 75, (1.0, 0.95, 0.86), 90))
write_hdr(os.path.join(out, "sky/spruit_sunrise_2k.hdr"),
          sky(W, H, (0.30, 0.38, 0.72), (1.00, 0.72, 0.42), (0.24, 0.20, 0.20), 7, 6, (1.0, 0.70, 0.42), 55))
write_hdr(os.path.join(out, "sky/rogland_moonlit_night_2k.hdr"),
          sky(W, H, (0.030, 0.055, 0.135), (0.075, 0.105, 0.195), (0.016, 0.018, 0.030), 36, 210, (0.72, 0.80, 1.0), 10))
for r, _, fs in os.walk(out):
    for f in sorted(fs):
        print("placeholder", os.path.relpath(os.path.join(r, f), out), os.path.getsize(os.path.join(r, f)))
