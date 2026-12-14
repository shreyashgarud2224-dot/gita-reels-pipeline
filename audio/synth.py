"""Our own sounds, made from code: every effect and music bed of the reels is synthesised here from noise, sine
partials, modal resonators and filters. Nothing is downloaded, so nothing carries anyone else's licence, and every
sound is seeded: the same name and seed always give the same samples.

    import synth
    x = synth.SFX["footsteps/step_floor"](seed=2)        # mono float64 at 48 kHz, peak -1 dBFS
    bed = synth.BEDS["tanpura"](seconds=64)               # stereo (2, n), loops seamlessly

`make_sounds.py` renders all of it into a library folder for sfxlib.py / sound.py.
Only numpy and scipy. Methods: modal synthesis (sum of damped partials) for anything struck — wood, steel, bells,
drums; noise shaped in the STFT domain for anything airy — whooshes, cloth, paper, wind, steam; additive partials
with a moving formant for the tanpura's buzzing bloom (jawari) and the conch.
"""
import numpy as np
from scipy import signal

SR = 48000


# ------------------------------------------------------------------ helpers
def R(seed):
    return np.random.default_rng(seed)


def n_of(sec):
    return int(round(sec * SR))


def tt(sec):
    return np.arange(n_of(sec)) / SR


def _sos(kind, f, order=2):
    return signal.butter(order, f, btype=kind, fs=SR, output="sos")


def lp(x, hz, order=2):
    return signal.sosfilt(_sos("lowpass", min(hz, SR / 2 - 100), order), x)


def hp(x, hz, order=2):
    return signal.sosfilt(_sos("highpass", hz, order), x)


def bp(x, lo, hi, order=2):
    return signal.sosfilt(_sos("bandpass", [lo, min(hi, SR / 2 - 100)], order), x)


def pink(n, r):
    """1/f noise (Kellet's filter on white noise), unit-ish RMS"""
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    y = signal.lfilter(b, a, r.standard_normal(n))
    return y / (np.std(y) + 1e-12)


def brown(n, r):
    y = lp(r.standard_normal(n), 180, 1)
    return y / (np.std(y) + 1e-12)


def decay(n, tau):
    return np.exp(-np.arange(n) / SR / tau)


def adsr(n, a=0.01, d=0.1, s=0.7, rel=0.2):
    e = np.full(n, s)
    na, nd, nr = n_of(a), n_of(d), n_of(rel)
    na = min(na, n)
    e[:na] = np.linspace(0, 1, na, endpoint=False) if na else e[:na]
    e[na:na + nd] = np.linspace(1, s, len(e[na:na + nd]))
    if nr:
        e[-nr:] *= np.linspace(1, 0, min(nr, n))
    return e


def fades(x, fin=0.003, fout=0.02):
    x = x.copy()
    a, b = min(n_of(fin), len(x)), min(n_of(fout), len(x))
    if a:
        x[:a] *= np.linspace(0, 1, a)
    if b:
        x[-b:] *= np.linspace(1, 0, b)
    return x


def peak(x, db=-1.0):
    m = np.max(np.abs(x)) + 1e-12
    return x / m * 10 ** (db / 20)


def smooth_env(n, r, k=6, floor=0.0):
    """a random, smooth 0..1 envelope made of k bumps"""
    e = np.zeros(n)
    for _ in range(k):
        c, w, a = r.uniform(0.05, 0.95) * n, r.uniform(0.04, 0.25) * n, r.uniform(0.4, 1.0)
        e += a * np.exp(-0.5 * ((np.arange(n) - c) / w) ** 2)
    return floor + (1 - floor) * e / (e.max() + 1e-12)


def shaped_noise(n, r, centre, width, amp=None, colour="white"):
    """noise whose spectrum is a moving Gaussian band: centre(t) and width(t) in Hz (arrays over STFT frames or
    callables of u = 0..1). Done in the STFT domain, so a sweep never clicks."""
    x = r.standard_normal(n) if colour == "white" else pink(n, r)
    f, t, Z = signal.stft(x, fs=SR, nperseg=1024, noverlap=768)
    u = np.linspace(0, 1, Z.shape[1])
    c = centre(u) if callable(centre) else np.interp(u, np.linspace(0, 1, len(centre)), centre)
    w = width(u) if callable(width) else np.interp(u, np.linspace(0, 1, len(width)), width)
    lf, lc = np.log(f[:, None] + 20), np.log(c[None, :] + 20)
    lw = np.log1p(w[None, :] / (c[None, :] + 20))
    Z *= np.exp(-0.5 * ((lf - lc) / lw) ** 2)
    _, y = signal.istft(Z, fs=SR, nperseg=1024, noverlap=768)
    y = y[:n]
    if amp is not None:
        y *= amp(np.linspace(0, 1, n)) if callable(amp) else amp
    return y


def modes(dur, freqs, taus, amps, r=None, detune=0.0, phase=True):
    """modal synthesis: a sum of exponentially decaying sine partials (anything struck)"""
    t = tt(dur)
    y = np.zeros_like(t)
    for f, tau, a in zip(freqs, taus, amps):
        ph = r.uniform(0, 2 * np.pi) if (phase and r is not None) else 0.0
        ff = f * (1 + (r.uniform(-detune, detune) if (r is not None and detune) else 0))
        y += a * np.sin(2 * np.pi * ff * t + ph) * np.exp(-t / tau)
    # end inside a fade, never on a cut: a partial still ringing when `dur` runs out would click
    k = n_of(min(0.3 * dur, 0.5 * max(taus)))
    if k > 1:
        y[-k:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, k))
    y[: n_of(0.0005)] *= np.linspace(0, 1, n_of(0.0005))
    return y


def chirp_tone(dur, f0, f1, tau=None, curve="exp"):
    t = tt(dur)
    if curve == "exp":
        f = f0 * (f1 / f0) ** (t / dur)
    else:
        f = f0 + (f1 - f0) * t / dur
    y = np.sin(2 * np.pi * np.cumsum(f) / SR)
    if tau:
        y *= np.exp(-t / tau)
        k = n_of(min(0.3 * dur, 0.5 * tau))                 # end inside a fade, as modes() does
        if k > 1:
            y[-k:] *= 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, k))
    return y


def reverb(x, t60=1.2, mix=0.25, r=None, bright=5000, pre=0.012):
    """convolution with a seeded, exponentially decaying noise tail: a plain, roomy space"""
    r = r or R(7)
    n = n_of(t60 * 1.1)
    ir = lp(r.standard_normal(n), bright, 1) * np.exp(-6.9 * np.arange(n) / SR / t60)
    ir = np.concatenate([np.zeros(n_of(pre)), ir])
    ir /= np.sqrt(np.sum(ir ** 2)) + 1e-12
    wet = signal.fftconvolve(x, ir)[: len(x) + len(ir) - 1]
    dry = np.concatenate([x, np.zeros(len(wet) - len(x))])
    return dry * (1 - mix) + wet * mix * 0.9


def place(buf, x, t):
    i = n_of(t)
    a, b = max(0, i), min(len(buf), i + len(x))
    if b > a:
        buf[a:b] += x[a - i: b - i]


def sat(x, drive=2.0):
    return np.tanh(drive * x) / np.tanh(drive)


# ------------------------------------------------------------------ effects
def step_floor(seed=0):
    """a shoe on a hard indoor floor: heel thump, then the toe"""
    r = R(seed)
    k = r.uniform(0.9, 1.12)
    def hit(g):
        n = n_of(0.16)
        body = modes(0.16, [95 * k, 160 * k, 260 * k], [0.03, 0.02, 0.012], [1, 0.5, 0.25], r)
        click = lp(r.standard_normal(n), 2600) * decay(n, 0.006)
        return g * (body + 0.6 * click)
    y = np.zeros(n_of(0.3))
    place(y, hit(1.0), 0.0)
    place(y, hit(r.uniform(0.35, 0.6)), r.uniform(0.05, 0.08))
    y = hp(y, 50)
    return peak(fades(reverb(y, 0.35, 0.12, r)))


def step_dirt(seed=0):
    """a foot on dry, gritty ground: a soft thump under a crunch of grains"""
    r = R(seed)
    n = n_of(0.32)
    y = 0.9 * lp(r.standard_normal(n), 400) * decay(n, 0.035)
    for _ in range(r.integers(25, 45)):
        g = n_of(r.uniform(0.003, 0.01))
        grain = bp(r.standard_normal(g), r.uniform(600, 1400), r.uniform(2500, 5000)) * np.hanning(g)
        place(y, grain * r.uniform(0.2, 0.8), abs(r.normal(0.05, 0.035)))
    return peak(fades(lp(hp(y, 60), 7000)))


def whoosh(seed=0, dur=0.9, lo=300, hi=2200, peak_at=0.6):
    """air moving past: a band of noise that sweeps up and away"""
    r = R(seed)
    n = n_of(dur)
    bell = lambda u: np.exp(-0.5 * ((u - peak_at) / 0.22) ** 2)
    y = shaped_noise(n, r, lambda u: lo * (hi / lo) ** bell(u) * (0.8 + 0.4 * u), lambda u: 300 + 900 * bell(u),
                     amp=lambda u: bell(u) ** 1.5, colour="pink")
    return peak(fades(y, 0.01, 0.05))


def riser(seed=0, dur=1.8):
    """a rising swell for the moment before a dip or a reveal"""
    r = R(seed)
    n = n_of(dur)
    y = shaped_noise(n, r, lambda u: 200 * (30 ** u), lambda u: 200 + 2500 * u, amp=lambda u: u ** 2.2, colour="pink")
    tone = chirp_tone(dur, 180, 720) * np.linspace(0, 1, n) ** 3 * 0.25
    return peak(fades(y + tone, 0.05, 0.03))


def thud(seed=0):
    """a soft, heavy hit: something set down hard, a body landing"""
    r = R(seed)
    n = n_of(0.7)
    body = chirp_tone(0.7, r.uniform(110, 140), 42, tau=0.14)
    knock = modes(0.7, np.array([190, 330, 520]) * r.uniform(0.9, 1.1), [0.05, 0.03, 0.02], [0.9, 0.5, 0.25], r)
    click = lp(r.standard_normal(n), 2200) * decay(n, 0.01)
    return peak(fades(hp(sat(body + knock + 0.6 * click, 1.8), 35), 0.001, 0.15))


def boom(seed=0):
    """a deep cinematic boom for the big reveal"""
    r = R(seed)
    n = n_of(3.0)
    sub = chirp_tone(3.0, 62, 28, tau=0.9)
    punch = chirp_tone(3.0, 160, 55, tau=0.18) * 0.7
    crack = bp(r.standard_normal(n), 250, 2500) * decay(n, 0.05) * 0.5
    rumble = lp(r.standard_normal(n), 400, 2) * decay(n, 1.1) * 0.6
    y = fades(hp(sat(sub + punch + crack + rumble, 2.2), 25), 0.002, 0.6)
    return peak(fades(reverb(y, 2.2, 0.3, r, bright=1800), 0.002, 0.3))


def hit_wood(seed=0):
    r = R(seed)
    k = r.uniform(0.85, 1.2)
    y = modes(0.5, np.array([190, 420, 700, 1120, 1650]) * k, [0.09, 0.06, 0.04, 0.025, 0.015], [1, 0.7, 0.5, 0.35, 0.2], r)
    n = len(y)
    y += 0.5 * bp(r.standard_normal(n), 800, 5000) * decay(n, 0.004)
    return peak(fades(reverb(y, 0.4, 0.1, r)))


def table_slam(seed=0):
    """a palm slammed on a table: the thud, the wood, and the things on it rattling"""
    r = R(seed)
    y = np.zeros(n_of(1.35))
    place(y, thud(seed) * 0.9, 0)
    place(y, hit_wood(seed + 11) * 0.7, 0.002)
    for i in range(3):
        place(y, clink(seed + 20 + i) * 0.12, 0.03 + 0.04 * i + r.uniform(0, 0.02))
    return peak(fades(y))


def cloth(seed=0):
    """fabric moving: a sleeve, a shift in the chair"""
    r = R(seed)
    dur = r.uniform(0.35, 0.7)
    n = n_of(dur)
    y = shaped_noise(n, r, lambda u: 2200 + 800 * np.sin(6 * u), lambda u: 2500 + 0 * u, colour="pink")
    y *= smooth_env(n, r, k=5)
    return peak(fades(y, 0.02, 0.05))


def page_turn(seed=0):
    """a page lifted, swept over, and laid flat"""
    r = R(seed)
    n = n_of(0.7)
    swish = shaped_noise(n, r, lambda u: 2500 + 3500 * u, lambda u: 4000 + 0 * u, amp=lambda u: np.sin(np.pi * u) ** 1.5)
    crackle = np.zeros(n)
    for _ in range(r.integers(18, 30)):
        g = n_of(r.uniform(0.002, 0.006))
        place(crackle, bp(r.standard_normal(g), 1800, 7000) * np.hanning(g) * r.uniform(0.3, 1), r.uniform(0.05, 0.5))
    flap = lp(r.standard_normal(n_of(0.05)), 900) * decay(n_of(0.05), 0.01)
    y = swish * 0.8 + crackle * 0.6
    place(y, flap * 0.8, 0.58)
    return peak(fades(lp(y, 8000), 0.01, 0.04))


def page_flick(seed=0):
    """a quick flick of paper"""
    r = R(seed)
    n = n_of(0.18)
    y = shaped_noise(n, r, lambda u: 4500 + 0 * u, lambda u: 3500 + 0 * u, amp=lambda u: np.exp(-u * 5) * np.minimum(1, u * 30))
    return peak(fades(y))


def tick(seed=0):
    """one tick of a wall clock (seed odd = the lower tock)"""
    r = R(seed)
    f = 2100 if seed % 2 == 0 else 1650
    y = modes(0.08, [f, f * 2.3, f * 3.9], [0.012, 0.006, 0.004], [1, 0.5, 0.3], r)
    n = len(y)
    y += 0.6 * hp(r.standard_normal(n), 3000) * decay(n, 0.0015)
    return peak(fades(y, 0.0005, 0.01))


def clock_loop(seed=0, seconds=12):
    """a wall clock ticking once a second, tick and tock"""
    y = np.zeros(n_of(seconds))
    for i in range(seconds):
        place(y, tick(i % 2) * 0.9, i + 0.02)
    return peak(y)


def clink(seed=0):
    """steel plate or tumbler touched: bright, inharmonic, ringing"""
    r = R(seed)
    f0 = r.uniform(900, 1500)
    y = modes(1.2, f0 * np.array([1, 2.76, 5.40, 8.93]), [0.45, 0.28, 0.16, 0.09], [1, 0.6, 0.35, 0.2], r, detune=0.004)
    n = len(y)
    y += 0.3 * hp(r.standard_normal(n), 4000) * decay(n, 0.002)
    return peak(fades(y, 0.0005, 0.1))


def cooker_whistle(seed=0):
    """an Indian pressure cooker letting off steam: the hiss builds, the whistle shrieks, it dies"""
    r = R(seed)
    dur = 3.2
    n = n_of(dur)
    t = tt(dur)
    env = np.interp(t, [0, 0.5, 0.9, 2.4, 3.0, dur], [0, 0.25, 1.0, 0.95, 0.15, 0])
    f0 = r.uniform(1650, 2000)
    fm = f0 * (1 + 0.025 * np.sin(2 * np.pi * r.uniform(5, 7) * t) + 0.04 * np.interp(t, [0, 0.9, dur], [-1, 0, -0.5]))
    tone = np.sin(2 * np.pi * np.cumsum(fm) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(fm) / SR)
    breathy = shaped_noise(n, r, lambda u: f0 + 0 * u, lambda u: 260 + 0 * u)
    breathy /= np.std(breathy) + 1e-12
    hiss = hp(r.standard_normal(n), 3500) * np.interp(t, [0, 0.6, 2.8, dur], [0.1, 0.5, 0.4, 0])
    y = env * (0.5 * tone + 0.6 * breathy) + 0.25 * hiss
    return peak(fades(reverb(y, 0.6, 0.15, r)))


def sizzle(seed=0, dur=4.0):
    """tadka in hot oil: a bed of hiss with crackles"""
    r = R(seed)
    n = n_of(dur)
    y = 0.3 * bp(r.standard_normal(n), 2500, 8000) * (0.7 + 0.3 * smooth_env(n, r, 8))
    for _ in range(int(dur * 60)):
        g = n_of(r.uniform(0.001, 0.004))
        place(y, bp(r.standard_normal(g), 1200, 7000) * np.hanning(g) * r.uniform(0.2, 1.2), r.uniform(0, dur))
    return peak(fades(lp(y, 9000), 0.2, 0.4))


def phone_buzz(seed=0):
    """a phone vibrating on a table: two buzzes"""
    r = R(seed)
    y = np.zeros(n_of(1.2))
    for k in range(2):
        d = 0.38
        t = tt(d)
        car = np.tanh(3 * np.sin(2 * np.pi * r.uniform(150, 175) * t))
        rattle = bp(r.standard_normal(len(t)), 300, 2500) * 0.3
        e = np.minimum(1, t / 0.02) * np.minimum(1, (d - t) / 0.03)
        place(y, (car + rattle) * e, 0.02 + k * 0.58)
    return peak(y)


def notification(seed=0):
    """a soft two-note chime of a phone message"""
    r = R(seed)
    y = np.zeros(n_of(0.9))
    notes = [(1318.5, 1760.0), (1568.0, 2093.0)][seed % 2]
    for i, f in enumerate(notes):
        place(y, modes(0.6, [f, 2 * f, 3.01 * f], [0.25, 0.12, 0.06], [1, 0.25, 0.1], r), i * 0.13)
    return peak(fades(reverb(y, 0.5, 0.15, r)))


def pop(seed=0):
    """a small pop for a caption or a thing appearing"""
    r = R(seed)
    f0 = r.uniform(700, 1000)
    y = chirp_tone(0.09, f0, f0 * 0.45, tau=0.03)
    return peak(fades(y, 0.0005, 0.01))


def click(seed=0):
    r = R(seed)
    n = n_of(0.03)
    y = bp(r.standard_normal(n), 2000, 8000) * decay(n, 0.002)
    return peak(fades(y, 0.0002, 0.005))


def keyboard(seed=0, seconds=3.0):
    """typing on a keyboard: bursts of key clicks"""
    r = R(seed)
    y = np.zeros(n_of(seconds))
    t = 0.05
    while t < seconds - 0.1:
        k = modes(0.05, [r.uniform(1800, 3200), r.uniform(4000, 6000)], [0.006, 0.003], [1, 0.4], r)
        k += 0.4 * hp(r.standard_normal(len(k)), 2500) * decay(len(k), 0.002)
        place(y, k * r.uniform(0.4, 1.0), t)
        t += r.uniform(0.07, 0.16) if r.uniform() > 0.12 else r.uniform(0.3, 0.6)
    return peak(lp(y, 9000))


# --- the field ---
def conch(seed=0):
    """the shankh: a brassy, breathy horn call that swells, holds and falls away"""
    r = R(seed)
    dur = r.uniform(3.4, 4.2)
    t = tt(dur)
    n = len(t)
    f0 = [300.0, 340.0, 270.0][seed % 3]
    glide = np.interp(t, [0, 0.35, dur - 0.5, dur], [0.9, 1.0, 1.0, 0.95])
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.8)
    f = f0 * glide * vib
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.interp(t, [0, 0.3, 0.6, dur - 0.6, dur], [0, 0.8, 1.0, 0.9, 0]) ** 1.3
    y = np.zeros(n)
    for k in range(1, 26):
        fk = f0 * k
        formant = np.exp(-0.5 * ((np.log(fk) - np.log(1150)) / 0.35) ** 2) + 0.5 * np.exp(-0.5 * ((np.log(fk) - np.log(2600)) / 0.3) ** 2)
        bright = np.clip(env, 0, 1) ** (0.4 * k / 6)   # louder = brighter, as in any horn
        y += (1 / k ** 0.6) * (0.25 + formant) * bright * np.sin(k * ph + r.uniform(0, 6.28))
    breath = shaped_noise(n, r, lambda u: f0 * 3 + 0 * u, lambda u: 900 + 0 * u) * 0.08
    y = env * y + breath * env
    return peak(fades(reverb(y, 2.6, 0.35, r, bright=4000), 0.01, 0.4))


def war_drum(seed=0):
    """a big low drum on the battlefield"""
    r = R(seed)
    f0 = r.uniform(58, 72)
    y = modes(1.6, f0 * np.array([1, 1.59, 2.14, 2.30, 2.65]), [0.45, 0.25, 0.18, 0.15, 0.1], [1, 0.5, 0.35, 0.25, 0.2], r)
    n = len(y)
    y *= 1 + 0.15 * np.exp(-np.arange(n) / SR / 0.05)   # the skin's first push
    y += modes(1.6, f0 * np.array([3.6, 5.1, 6.7]), [0.06, 0.04, 0.03], [0.6, 0.4, 0.25], r)
    y += 0.6 * bp(r.standard_normal(n), 200, 1800) * decay(n, 0.025)
    return peak(fades(reverb(sat(y, 1.6), 1.8, 0.3, r, bright=2500), 0.001, 0.3))


def metal_clash(seed=0):
    """swords or shields meeting"""
    r = R(seed)
    f0 = r.uniform(1900, 2600)
    y = modes(1.4, f0 * np.array([1, 1.47, 2.09, 2.56, 3.39, 4.15]), [0.5, 0.35, 0.3, 0.2, 0.15, 0.1], [1, 0.8, 0.6, 0.5, 0.3, 0.25], r, detune=0.01)
    n = len(y)
    y += 1.2 * hp(r.standard_normal(n), 2500) * decay(n, 0.012)
    return peak(fades(reverb(y, 1.2, 0.25, r)))


# --- the divine ---
def temple_bell(seed=0):
    """a temple bell: struck once, beating partials ringing a long time"""
    r = R(seed)
    f0 = [520.0, 440.0, 600.0][seed % 3]
    ratios = np.array([0.5, 1.0, 1.183, 1.506, 2.0, 2.514, 2.662, 3.011, 4.166])
    taus = np.array([6.0, 4.5, 3.5, 2.8, 2.2, 1.6, 1.4, 1.0, 0.6])
    amps = np.array([0.5, 1.0, 0.6, 0.5, 0.45, 0.3, 0.25, 0.2, 0.12])
    y = modes(12.0, f0 * ratios, taus, amps, r) + modes(12.0, f0 * ratios * 1.0025, taus, amps * 0.6, r)   # the beating
    n = len(y)
    y += 0.25 * bp(r.standard_normal(n), 1500, 7000) * decay(n, 0.004)
    return peak(fades(reverb(y, 3.0, 0.3, r, bright=6000), 0.001, 0.8))


def shimmer(seed=0):
    """a soft rising shimmer of high bell tones, for a moment of insight"""
    r = R(seed)
    dur = 3.0
    y = np.zeros(n_of(dur + 2))
    scale = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2]                  # Sa Re Ga Pa Dha Sa'
    base = [880.0, 784.0][seed % 2]
    for i in range(10):
        f = base * scale[i % 6] * (2 if i >= 6 else 1)
        tone = modes(2.0, [f, 2.001 * f, 3.0 * f], [1.2, 0.6, 0.3], [1, 0.2, 0.06], r)
        place(y, tone * (0.5 + 0.5 * i / 9) * fades(np.ones(len(tone)), 0.02, 0.2), 0.18 * i + r.uniform(0, 0.03))
    return peak(fades(reverb(y, 3.5, 0.5, r, bright=9000), 0.05, 1.0))


# --- ambiences (beds for --ambience; mono, loop seamlessly) ---
def _loop(y, xf=2.0):
    """make y loop: crossfade its last xf seconds onto its start, then drop them"""
    k = n_of(xf)
    head, tail = y[:k].copy(), y[-k:]
    w = np.linspace(0, 1, k)
    y = y[:-k].copy()
    y[:k] = head * w + tail * (1 - w)
    return y


def room_tone(seed=0, seconds=24):
    r = R(seed)
    n = n_of(seconds + 2)
    t = np.arange(n) / SR
    y = 0.6 * brown(n, r) + 0.08 * lp(pink(n, r), 1200) + 0.02 * (np.sin(2 * np.pi * 50 * t) + 0.5 * np.sin(2 * np.pi * 100 * t))
    return peak(_loop(hp(y, 80)), -6)


def office_air(seed=0, seconds=24):
    """an office: ventilation, a far keyboard now and then"""
    r = R(seed)
    n = n_of(seconds + 2)
    y = 0.5 * brown(n, r) + 0.25 * lp(pink(n, r), 900) * (0.85 + 0.15 * smooth_env(n, r, 6))
    kb = keyboard(seed + 5, seconds + 2)
    t = np.arange(n) / SR
    y += 0.012 * (np.sin(2 * np.pi * 120 * t) + 0.5 * np.sin(2 * np.pi * 240 * t))     # the tube lights' hum
    y = hp(y, 80) + 0.05 * lp(kb, 4000)
    return peak(_loop(y), -6)


def home_kitchen(seed=0, seconds=24):
    """a home: the ceiling fan's whir, the fridge's hum, traffic far off, a bird outside"""
    r = R(seed)
    n = n_of(seconds + 2)
    t = np.arange(n) / SR
    fan = lp(pink(n, r), 700) * (1 + 0.25 * np.sin(2 * np.pi * 12.6 * t))
    fridge = 0.05 * (np.sin(2 * np.pi * 50 * t) + 0.6 * np.sin(2 * np.pi * 100 * t) + 0.3 * np.sin(2 * np.pi * 150 * t))
    traffic = 0.4 * brown(n, r) * (0.7 + 0.3 * smooth_env(n, r, 5))
    y = 0.35 * fan + fridge + traffic
    for _ in range(int(seconds / 5)):                        # a bird outside, now and then
        c = np.zeros(n_of(0.4))
        for j in range(r.integers(2, 5)):
            place(c, chirp_tone(0.07, r.uniform(3200, 4200), r.uniform(4500, 5600), tau=0.03), j * 0.09)
        place(y, c * 0.08, r.uniform(0.5, seconds - 1))
    return peak(_loop(hp(y, 70)), -6)


def battlefield(seed=0, seconds=24):
    """the open field: wind in gusts, a far army murmuring, a drum somewhere"""
    r = R(seed)
    n = n_of(seconds + 2)
    gust = smooth_env(n, r, 10, floor=0.25)
    wind = shaped_noise(n, r, lambda u: 350 + 700 * np.interp(u, np.linspace(0, 1, n), gust), lambda u: 500 + 0 * u, colour="pink")
    wind *= gust
    crowd = np.zeros(n)
    for v in range(24):                                        # many voices, each a formant pair that drifts
        f1, f2 = r.uniform(400, 800), r.uniform(1000, 2000)
        voice = bp(r.standard_normal(n), f1 * 0.8, f1 * 1.2) + 0.5 * bp(r.standard_normal(n), f2 * 0.85, f2 * 1.15)
        crowd += voice * smooth_env(n, r, 8, floor=0.1)
    crowd = lp(crowd, 1500) / (np.std(crowd) + 1e-12)
    y = 0.9 * wind / (np.std(wind) + 1e-12) + 0.25 * crowd
    for k in range(int(seconds / 6)):
        place(y, lp(war_drum(seed + k), 600) * 0.25, r.uniform(1, seconds - 2))
    return peak(_loop(y), -6)


def crickets(seed=0, seconds=24):
    """night: crickets, a breath of wind"""
    r = R(seed)
    n = n_of(seconds + 2)
    y = 0.15 * bp(pink(n, r), 120, 500)
    for c in range(5):
        f = r.uniform(4200, 5200)
        rate, burst = r.uniform(1.2, 2.5), r.uniform(0.12, 0.25)
        t0 = r.uniform(0, 1)
        g = r.uniform(0.08, 0.2)
        tb = tt(burst)
        chirp = np.sin(2 * np.pi * f * tb) * (0.5 + 0.5 * np.sin(2 * np.pi * 60 * tb)) * np.hanning(len(tb))
        t = t0
        while t < seconds + 1.5:
            place(y, chirp * g, t)
            t += 1 / rate
    return peak(_loop(y), -6)


# ------------------------------------------------------------------ music beds (stereo)
SA = 138.59          # C#3: the tonic (Sa) of every bed, a usual tanpura pitch for a male voice


def _pluck(f0, dur, r, bloom=1.0):
    """one tanpura string: rich harmonics whose emphasis climbs and settles as the note rings (the jawari buzz)"""
    t = tt(dur)
    y = np.zeros_like(t)
    det = 1 + r.uniform(-0.0008, 0.0008)
    centre = 3 + 14 * bloom * (1 - np.exp(-t / 0.9)) * np.exp(-t / 5.0)     # the harmonic the bloom sits on
    for k in range(1, 40):
        if f0 * k > 9000:
            break
        a = (1 / k ** 0.9) * np.exp(-t / (3.2 / (1 + 0.04 * k)))
        a = a * (0.35 + 1.4 * np.exp(-0.5 * ((k - centre) / 2.5) ** 2))
        y += a * np.sin(2 * np.pi * f0 * det * k * t + r.uniform(0, 6.28))
    y *= np.minimum(1, t / 0.004)
    return y


def tanpura(seconds=64, seed=0, sa=SA):
    """a tanpura cycle: Pa, Sa, Sa, low Sa — over and over, never quite the same"""
    r = R(seed)
    total = seconds + 6
    L, Rt = np.zeros(n_of(total)), np.zeros(n_of(total))
    strings = [(sa * 3 / 4, -0.35), (sa, -0.1), (sa, 0.1), (sa / 2, 0.35)]     # Pa (lower), Sa, Sa, kharaj Sa
    plucks = {i: _pluck(f, 6.0, R(seed * 10 + i), bloom=1.0 - 0.15 * (i == 3)) for i, (f, _) in enumerate(strings)}
    t, cyc = 0.0, 0
    while t < total - 0.5:
        for i, (f, pan) in enumerate(strings):
            x = plucks[i] * r.uniform(0.8, 1.0) * (1.3 if i == 3 else 1.0)
            th = (pan + 1) * np.pi / 4
            place(L, x * np.cos(th), t)
            place(Rt, x * np.sin(th), t)
            t += [1.05, 1.0, 1.0, 1.35][i] * r.uniform(0.97, 1.03)
        cyc += 1
    y = np.stack([L, Rt])
    y = np.stack([reverb(c, 2.4, 0.3, R(seed + 3 + j), bright=6000)[: y.shape[1]] for j, c in enumerate(y)])
    return _loop_st(y, seconds)


def _pad(seconds, freqs, r, bright=1500, swell=8.0):
    """a soft sustained chord: detuned sines and a filtered saw, breathing slowly"""
    n = n_of(seconds)
    t = np.arange(n) / SR
    out = np.zeros((2, n))
    for j, f in enumerate(freqs):
        for side, det in ((0, -0.0025), (1, 0.0025)):
            ff = f * (1 + det + r.uniform(-0.001, 0.001))
            v = np.sin(2 * np.pi * ff * t + r.uniform(0, 6.28)) + 0.3 * np.sin(4 * np.pi * ff * t)
            out[side] += v * (0.8 + 0.2 * np.sin(2 * np.pi * t / (swell + j) + r.uniform(0, 6.28)))
    out = np.stack([lp(c, bright) for c in out])
    return out / (np.max(np.abs(out)) + 1e-12)


def _loop_st(y, seconds, xf=4.0):
    """stereo version of _loop, cut to `seconds`"""
    k = n_of(xf)
    m = n_of(seconds)
    y = y[:, : m + k]
    w = np.linspace(0, 1, k)
    out = y[:, :m].copy()
    out[:, :k] = y[:, :k] * w + y[:, m: m + k] * (1 - w)
    return out / (np.max(np.abs(out)) + 1e-12) * 10 ** (-1 / 20)


def bed_calm(seconds=64, seed=0):
    """the payoff: tanpura with a warm Sa–Pa pad underneath"""
    tp = tanpura(seconds + 4, seed)
    pad = _pad(seconds + 4, [SA / 2, SA * 3 / 4, SA, SA * 3 / 2], R(seed + 9), bright=1200, swell=9.0)
    y = tp[:, : pad.shape[1]] + 0.35 * pad[:, : tp.shape[1]]
    return _loop_st(y, seconds)


def bed_tension(seconds=64, seed=0):
    """the hook: a low drone with a slow heartbeat and a thin, uneasy high tone — stress, a clock running out"""
    r = R(seed)
    total = seconds + 4
    n = n_of(total)
    t = np.arange(n) / SR
    drone = _pad(total, [SA / 2, SA, SA * 1.0595, SA * 2], r, bright=1100, swell=6.0)    # Sa with a flat Re: uneasy
    air = shaped_noise(n, r, lambda u: 3000 + 0 * u, lambda u: 2500 + 0 * u, colour="pink")
    air = air / (np.std(air) + 1e-12) * (0.6 + 0.4 * smooth_env(n, r, 6))
    beat = np.zeros(n)
    k = 0
    while k * 0.86 < total - 1:                                  # lub-dub at ~70 bpm
        lub = sat(chirp_tone(0.18, 90, 45, tau=0.06) + 0.5 * chirp_tone(0.18, 180, 110, tau=0.03), 2.5)
        lub = lp(lub + 0.15 * lp(r.standard_normal(len(lub)), 900) * decay(len(lub), 0.01), 1200)
        place(beat, lub, k * 0.86)
        place(beat, lub * 0.6, k * 0.86 + 0.22)
        k += 1
    high = np.sin(2 * np.pi * SA * 8 * t) * 0.5 + np.sin(2 * np.pi * SA * 8 * 1.0595 * t) * 0.5
    high *= 0.5 + 0.5 * np.sin(2 * np.pi * t / 11)
    y = 0.7 * drone + np.stack([0.06 * air, 0.06 * np.roll(air, 4800)]) + 0.8 * beat + 0.025 * high
    return _loop_st(np.stack([hp(c, 35) for c in y]), seconds)


def bed_rise(seconds=12, seed=0):
    """a turn from the problem to the answer: the tanpura enters under a slow swell that opens up, ending on a bell"""
    r = R(seed)
    n = n_of(seconds)
    tp = tanpura(seconds, seed)[:, :n]
    pad = _pad(seconds, [SA / 2, SA * 3 / 4, SA, SA * 5 / 4, SA * 3 / 2], r, bright=900, swell=20.0)[:, :n]
    u = np.linspace(0, 1, n)
    y = tp * u ** 0.7 + 0.5 * pad * u ** 1.5
    bell = temple_bell(seed)[: n_of(4)] * 0.35
    for c in range(2):
        place(y[c], bell, seconds - 4.2)
    y[:, -n_of(0.5):] *= np.linspace(1, 0, n_of(0.5))
    return y / (np.max(np.abs(y)) + 1e-12) * 10 ** (-1 / 20)


# ------------------------------------------------------------------ the catalogue
def _seeds(fn, k):
    return {f"{fn.__name__}_{i + 1}": (lambda s, f=fn, i=i: f(seed=s * 100 + i)) for i in range(k)}


SFX = {}
for cat, items in {
    "footsteps": [(step_floor, 6), (step_dirt, 6)],
    "whoosh": [(whoosh, 3)],
    "impact": [(thud, 3), (boom, 2), (hit_wood, 3), (table_slam, 2)],
    "cloth": [(cloth, 4)],
    "paper": [(page_turn, 3), (page_flick, 3)],
    "clock": [(tick, 2)],
    "kitchen": [(cooker_whistle, 2), (clink, 4), (sizzle, 1)],
    "phone": [(phone_buzz, 2), (notification, 2), (keyboard, 1)],
    "ui": [(pop, 3), (click, 2)],
    "battle": [(conch, 3), (war_drum, 3), (metal_clash, 3)],
    "divine": [(temple_bell, 3), (shimmer, 2)],
}.items():
    for fn, k in items:
        for name, f in _seeds(fn, k).items():
            SFX[f"{cat}/{name}"] = f
# variants with their own names: a fast whoosh, a soft one, a riser; the clock as a loop
for i in range(3):
    SFX[f"whoosh/whoosh_fast_{i + 1}"] = (lambda s, i=i: whoosh(seed=s * 100 + 50 + i, dur=0.38, lo=600, hi=4200, peak_at=0.55))
    SFX[f"whoosh/whoosh_soft_{i + 1}"] = (lambda s, i=i: whoosh(seed=s * 100 + 60 + i, dur=1.1, lo=250, hi=1500, peak_at=0.6))
for i in range(2):
    SFX[f"whoosh/riser_{i + 1}"] = (lambda s, i=i: riser(seed=s * 100 + 70 + i))
SFX["clock/clock_ticking_loop"] = lambda s: clock_loop(seed=s)

AMBIENCE = {"room_tone": room_tone, "office": office_air, "home_kitchen": home_kitchen, "battlefield": battlefield,
            "night_crickets": crickets}
BEDS = {"tanpura": tanpura, "calm": bed_calm, "tension": bed_tension, "rise": bed_rise}
