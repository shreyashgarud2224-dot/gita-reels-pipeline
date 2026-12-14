// IDEA 1 · GRAPHICS: the visual storytelling drawn over the picture, in screen space (1080 x 1920), shot by shot.
// The vision-board stickers, the phone left on read, the three-level map in the sky, the gears of karma, the stamp,
// the golden hand. <Short> draws this inside the picture layer, so whips and zooms carry it with the frame, and the
// captions stay on top of it.
//
// Everything stays above y = 1260: the captions sit in the band just under that (Captions.tsx, bottom 512).
// Every time is a frame from layout.ts (the voice), so re-narrating re-times the graphics too.
import React from "react";
import type { FrameState } from "../../kit/production/sequence";
import { EDIT, L, LE, shotById } from "./layout";

const FONT = "Arial Black, Arial, sans-serif";
const INK = "#1d1712", CREAM = "#fff6e8";
export const LEVEL = {
  attraction: { color: "#E07A2E", dark: "#9C4E16", title: "LAW OF ATTRACTION", sub: "the soul desires" },
  karma: { color: "#3F6FB0", dark: "#22436F", title: "LAW OF KARMA", sub: "nature arranges" },
  love: { color: "#E8B83A", dark: "#9A7414", title: "LAW OF LOVE", sub: "God decides" },
};

// ---------------- easing ----------------
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
const ramp = (f: number, a: number, b: number) => ease((f - a) / Math.max(1, b - a));
/** a pop-in with a little overshoot: 0 → 1.12 → 1 over `d` frames */
const pop = (f: number, at: number, d = 9) => {
  const t = clamp((f - at) / d);
  if (t <= 0) return 0;
  const s = 1.70158 * 1.3;
  const u = t - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
};

// ---------------- small drawings ----------------
const House: React.FC<{ c?: string }> = ({ c = "#C4503C" }) => (
  <g>
    <polygon points="-60,-5 0,-58 60,-5" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-46} y={-6} width={92} height={62} fill="#F2E3C6" stroke={INK} strokeWidth={6} />
    <rect x={-12} y={18} width={24} height={38} fill="#735644" stroke={INK} strokeWidth={4} />
  </g>
);
const Car: React.FC<{ c?: string }> = ({ c = "#D33A3A" }) => (
  <g>
    <path d="M-70,20 L-62,-6 L-30,-10 L-14,-34 L30,-34 L48,-8 L70,-2 L72,20 Z" fill={c} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-8,-28 L26,-28 L38,-10 L-22,-10 Z" fill="#BFE0F2" stroke={INK} strokeWidth={3} />
    <circle cx={-38} cy={22} r={15} fill="#2B2A2E" stroke={INK} strokeWidth={5} />
    <circle cx={42} cy={22} r={15} fill="#2B2A2E" stroke={INK} strokeWidth={5} />
  </g>
);
const Briefcase: React.FC<{ c?: string }> = ({ c = "#6E4B2E" }) => (
  <g>
    <rect x={-20} y={-44} width={40} height={20} rx={6} fill="none" stroke={INK} strokeWidth={7} />
    <rect x={-58} y={-28} width={116} height={74} rx={10} fill={c} stroke={INK} strokeWidth={6} />
    <rect x={-10} y={0} width={20} height={14} fill="#E8B83A" stroke={INK} strokeWidth={3} />
  </g>
);
const Icon: React.FC<{ k: "house" | "car" | "job" }> = ({ k }) => (k === "house" ? <House /> : k === "car" ? <Car /> : <Briefcase />);

/** a sticker: white card with a fat ink edge, the icon and a word under it */
const Sticker: React.FC<{ x: number; y: number; s: number; rot: number; k: "house" | "car" | "job"; word: string; o?: number }> = ({ x, y, s, rot, k, word, o = 1 }) =>
  s <= 0.001 ? null : (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <rect x={-120} y={-110} width={240} height={220} rx={28} fill={CREAM} stroke={INK} strokeWidth={8} />
      <g transform="translate(0,-18)"><Icon k={k} /></g>
      <text x={0} y={86} textAnchor="middle" fontFamily={FONT} fontSize={34} fill={INK}>{word}</text>
    </g>
  );

const Label: React.FC<{ x: number; y: number; text: string; size?: number; fill?: string; stroke?: string; o?: number; rot?: number; s?: number }> =
  ({ x, y, text, size = 64, fill = CREAM, stroke = INK, o = 1, rot = 0, s = 1 }) => (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
      <text textAnchor="middle" fontFamily={FONT} fontSize={size} fill={fill} stroke={stroke} strokeWidth={size * 0.16} paintOrder="stroke" strokeLinejoin="round">{text}</text>
    </g>
  );

/** a gear: n teeth, radius r, turned by `a` degrees */
const Gear: React.FC<{ x: number; y: number; r: number; n: number; a: number; c: string; label?: string; o?: number }> = ({ x, y, r, n, a, c, label, o = 1 }) => {
  const pts: string[] = [];
  for (let i = 0; i < n * 4; i++) {
    const th = (i / (n * 4)) * Math.PI * 2;
    const rr = i % 4 < 2 ? r : r * 0.84;
    pts.push(`${(rr * Math.cos(th)).toFixed(1)},${(rr * Math.sin(th)).toFixed(1)}`);
  }
  return (
    <g transform={`translate(${x},${y})`} opacity={o}>
      <g transform={`rotate(${a})`}>
        <polygon points={pts.join(" ")} fill={c} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <circle r={r * 0.32} fill={CREAM} stroke={INK} strokeWidth={6} />
      </g>
      {label && <text y={r + 58} textAnchor="middle" fontFamily={FONT} fontSize={36} fill={CREAM} stroke={INK} strokeWidth={6} paintOrder="stroke">{label}</text>}
    </g>
  );
};

// ---------------- the map: three levels ----------------
// A pyramid in three bands, drawn over the sky. Bottom is level one, top is level three.
const PY = { cx: 540, top: 230, base: 1170, half: 460, gap: 18 };
const bandY = (i: number) => {
  const h = (PY.base - PY.top) / 3;
  const y1 = PY.base - i * h, y0 = y1 - h + PY.gap;
  return [y0, y1] as const;
};
const halfAt = (y: number) => (PY.half * (y - PY.top)) / (PY.base - PY.top);

type BandState = { shown: number; lit: number; dashed?: boolean; mark?: string };
const Band: React.FC<{ i: number; lv: typeof LEVEL.love; st: BandState; f: number }> = ({ i, lv, st, f }) => {
  if (st.shown <= 0.001) return null;
  const [y0, y1] = bandY(i), a = halfAt(y0), b = halfAt(y1);
  const pts = i === 2
    ? `${PY.cx},${y0} ${PY.cx + b},${y1} ${PY.cx - b},${y1}`
    : `${PY.cx - a},${y0} ${PY.cx + a},${y0} ${PY.cx + b},${y1} ${PY.cx - b},${y1}`;
  const s = 0.6 + 0.4 * st.shown, mid = (y0 + y1) / 2 + (i === 2 ? 40 : 0);
  const glow = st.lit * (0.75 + 0.25 * Math.sin(f / 6));
  return (
    <g opacity={st.shown} transform={`translate(${PY.cx},${mid}) scale(${s}) translate(${-PY.cx},${-mid})`}>
      {st.dashed ? (
        <polygon points={pts} fill="rgba(255,246,232,0.10)" stroke={CREAM} strokeWidth={7} strokeDasharray="22 16" strokeLinejoin="round" />
      ) : (
        <>
          {glow > 0.02 && <polygon points={pts} fill="none" stroke={lv.color} strokeWidth={40} opacity={0.45 * glow} strokeLinejoin="round" />}
          <polygon points={pts} fill={st.lit > 0.5 ? lv.color : lv.dark} stroke={INK} strokeWidth={9} strokeLinejoin="round" opacity={0.55 + 0.45 * Math.max(st.lit, 0.4)} />
          <text x={PY.cx} y={mid - 4} textAnchor="middle" fontFamily={FONT} fontSize={i === 2 ? 40 : 52} fill={CREAM} stroke={INK} strokeWidth={8} paintOrder="stroke">{lv.title}</text>
          <text x={PY.cx} y={mid + 46} textAnchor="middle" fontFamily={FONT} fontSize={i === 2 ? 30 : 36} fill={CREAM} stroke={INK} strokeWidth={6} paintOrder="stroke">{lv.sub}</text>
        </>
      )}
      {st.dashed && <text x={PY.cx} y={mid + 30} textAnchor="middle" fontFamily={FONT} fontSize={96} fill={CREAM} stroke={INK} strokeWidth={10} paintOrder="stroke">?</text>}
      {st.mark && (
        <text x={PY.cx - b - 10} y={y1 - 14} textAnchor="end" fontFamily={FONT} fontSize={44} fill={CREAM} stroke={INK} strokeWidth={8} paintOrder="stroke">{st.mark}</text>
      )}
    </g>
  );
};
const Map: React.FC<{ f: number; b: [BandState, BandState, BandState]; zoom?: number; focus?: number }> = ({ f, b, zoom = 1, focus = 1 }) => {
  const [y0, y1] = bandY(focus), cy = (y0 + y1) / 2;
  return (
    <g transform={`translate(540,${cy}) scale(${zoom}) translate(-540,${-cy})`}>
      <Band i={0} lv={LEVEL.attraction} st={b[0]} f={f} />
      <Band i={1} lv={LEVEL.karma} st={b[1]} f={f} />
      <Band i={2} lv={LEVEL.love} st={b[2]} f={f} />
    </g>
  );
};

/** soft gold rays from a point */
const Rays: React.FC<{ x: number; y: number; o: number; f: number; r?: number }> = ({ x, y, o, f, r = 900 }) => {
  if (o <= 0.01) return null;
  const rays = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 360 + f * 0.4;
    rays.push(<polygon key={i} points={`0,0 ${r},-38 ${r},38`} transform={`rotate(${a})`} fill="#FFE29A" opacity={0.16} />);
  }
  return <g transform={`translate(${x},${y})`} opacity={o}>{rays}<circle r={150} fill="#FFF1C4" opacity={0.35} /></g>;
};

/** the golden hand of Love: an open palm, seen from the front */
const Hand: React.FC<{ x: number; y: number; s: number; rot: number; o: number }> = ({ x, y, s, rot, o }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <circle r={170} fill="#FFE7A8" opacity={0.35} />
    <path d="M-60,140 C-75,70 -95,20 -110,-30 C-118,-55 -88,-66 -76,-44 L-52,0 L-56,-110 C-56,-138 -22,-138 -22,-110 L-20,-20 L-16,-140 C-16,-168 18,-168 18,-140 L20,-22 L28,-124 C28,-150 62,-150 60,-122 L54,-14 L70,-86 C74,-112 104,-106 100,-80 L80,40 C74,90 54,120 50,140 Z"
      fill="#F2C14E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  </g>
);

/** a phone with a chat on it */
const Phone: React.FC<{ f: number; a: number }> = ({ f, a }) => {
  const s = pop(f, a, 10);
  if (s <= 0) return null;
  const m1 = pop(f, a + 6, 8), m2 = pop(f, L[2] + 30, 8), seen = f >= L[2] + 48;
  const dots = Math.floor((f / 8) % 4);
  return (
    <g transform={`translate(560,690) rotate(-4) scale(${s})`}>
      <rect x={-250} y={-470} width={500} height={940} rx={60} fill="#1E1E24" stroke={INK} strokeWidth={10} />
      <rect x={-226} y={-420} width={452} height={850} rx={30} fill="#F4F1EA" />
      <rect x={-226} y={-420} width={452} height={110} rx={30} fill="#E4DED2" />
      <circle cx={-170} cy={-365} r={30} fill="#3F3A64" />
      <text x={-170} y={-354} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#FFE29A">U</text>
      <text x={-122} y={-354} fontFamily={FONT} fontSize={38} fill={INK}>Universe</text>
      <g transform={`translate(196,-220) scale(${m1})`}>
        <rect x={-330} y={-50} width={330} height={100} rx={40} fill="#4F86E0" />
        <text x={-165} y={14} textAnchor="middle" fontFamily={FONT} fontSize={34} fill="#fff">Hello??</text>
      </g>
      <g transform={`translate(196,-80) scale(${m2})`}>
        <rect x={-380} y={-70} width={380} height={140} rx={40} fill="#4F86E0" />
        <text x={-190} y={-10} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#fff">Did you just</text>
        <text x={-190} y={34} textAnchor="middle" fontFamily={FONT} fontSize={30} fill="#fff">leave me on read?</text>
      </g>
      {seen && <text x={190} y={20} textAnchor="end" fontFamily={FONT} fontSize={28} fill="#7A7468">Seen</text>}
      {!seen && (
        <g transform="translate(-160,120)">
          <rect x={-50} y={-30} width={130} height={60} rx={30} fill="#E4DED2" />
          {[0, 1, 2].map((i) => <circle key={i} cx={-15 + i * 32} cy={0} r={9} fill="#7A7468" opacity={dots === i ? 1 : 0.35} />)}
        </g>
      )}
    </g>
  );
};

/** a meter bar: label, fill 0..1 (can go over 1, it then shakes and turns red) */
const Meter: React.FC<{ f: number; label: string; v: number; text: string; color: string; y?: number; s?: number }> = ({ f, label, v, text, color, y = 300, s = 1 }) => {
  if (s <= 0) return null;
  const over = v > 1, sh = over ? 6 * Math.sin(f * 2.1) : 0;
  return (
    <g transform={`translate(${540 + sh},${y}) scale(${s})`}>
      <text y={-60} textAnchor="middle" fontFamily={FONT} fontSize={48} fill={CREAM} stroke={INK} strokeWidth={8} paintOrder="stroke">{label}</text>
      <rect x={-380} y={-36} width={760} height={72} rx={36} fill={CREAM} stroke={INK} strokeWidth={8} />
      <rect x={-372} y={-28} width={Math.min(744, 744 * v)} height={56} rx={28} fill={over ? "#D33A3A" : color} />
      <text y={18} textAnchor="middle" fontFamily={FONT} fontSize={44} fill={CREAM} stroke={INK} strokeWidth={7} paintOrder="stroke">{text}</text>
    </g>
  );
};

/** a bubble with an icon, rising and wobbling */
const Bubble: React.FC<{ x: number; y: number; s: number; k: "house" | "car" | "job" | "heart" | "coin"; o?: number }> = ({ x, y, s, k, o = 1 }) =>
  s <= 0 ? null : (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
      <circle r={88} fill="rgba(255,255,255,0.35)" stroke={CREAM} strokeWidth={6} />
      <ellipse cx={-34} cy={-40} rx={18} ry={10} fill="#fff" opacity={0.7} transform="rotate(-30 -34 -40)" />
      <g transform="scale(0.7)">
        {k === "heart" ? <path d="M0,40 C-80,-20 -40,-80 0,-40 C40,-80 80,-20 0,40 Z" fill="#E0566B" stroke={INK} strokeWidth={7} />
          : k === "coin" ? <g><circle r={52} fill="#E8B83A" stroke={INK} strokeWidth={7} /><text y={20} textAnchor="middle" fontFamily={FONT} fontSize={60} fill={INK}>₹</text></g>
            : <Icon k={k} />}
      </g>
    </g>
  );

const Cobweb: React.FC<{ o: number }> = ({ o }) => (
  <g opacity={o} stroke="#F4F1EA" strokeWidth={3} fill="none">
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={1080} y1={0} x2={1080 - 300 * Math.cos((i / 4) * Math.PI / 2)} y2={300 * Math.sin((i / 4) * Math.PI / 2)} />)}
    {[90, 160, 230].map((r) => <path key={r} d={`M${1080 - r},0 Q${1080 - r * 0.72},${r * 0.28} ${1080 - r * 0.7},${r * 0.7} Q${1080 - r * 0.28},${r * 0.72} 1080,${r}`} />)}
  </g>
);

const Badge: React.FC<{ f: number; at: number; text: string; color: string; y?: number }> = ({ f, at, text, color, y = 230 }) => {
  const s = pop(f, at, 10);
  if (s <= 0) return null;
  const w = 40 + text.length * 34;
  return (
    <g transform={`translate(540,${y}) scale(${s})`}>
      <rect x={-w / 2} y={-56} width={w} height={112} rx={56} fill={color} stroke={INK} strokeWidth={8} />
      <text y={20} textAnchor="middle" fontFamily={FONT} fontSize={58} fill={CREAM} stroke={INK} strokeWidth={7} paintOrder="stroke">{text}</text>
    </g>
  );
};

// ---------------- shot by shot ----------------
const STICKERS = [
  { k: "house" as const, word: "BIG HOUSE", at: () => EDIT.house, x: 250, y: 330, rot: -10 },
  { k: "car" as const, word: "FAST CAR", at: () => EDIT.car, x: 820, y: 300, rot: 9 },
  { k: "job" as const, word: "DREAM JOB", at: () => EDIT.job, x: 560, y: 560, rot: -4 },
];

function graphicsFor(F: number, st: FrameState): React.ReactNode {
  const id = st.shot.id, f = F;
  switch (id) {
    case "hook":
    case "vision":
    case "manifest": {
      const big = id === "manifest" ? 1.18 : 1;
      const sparkle = id === "manifest";
      return (
        <>
          {sparkle && <Rays x={540} y={520} o={0.7} f={f} r={800} />}
          {STICKERS.map((s, i) => (
            <Sticker key={i} k={s.k} word={s.word} x={s.x + 8 * Math.sin(f / 11 + i)} y={s.y + 10 * Math.sin(f / 13 + i * 2)}
              rot={s.rot + 3 * Math.sin(f / 17 + i)} s={pop(f, s.at(), 9) * big} />
          ))}
        </>
      );
    }
    case "six-months": {
      const a = shotById(id).from;
      const n = Math.min(15, Math.floor((f - a - 2) / 1.6));
      const text = "6 MONTHS LATER".slice(0, Math.max(0, n));
      return (
        <>
          <Cobweb o={ramp(f, a + 10, a + 30)} />
          <Label x={540} y={300} text={text} size={86} />
          {/* the stickers, faded and hanging crooked */}
          {STICKERS.map((s, i) => <Sticker key={i} k={s.k} word={s.word} x={s.x} y={s.y + 90 + 30 * ramp(f, a + 20, a + 60)} rot={s.rot * 2.6} s={0.72} o={0.5} />)}
        </>
      );
    }
    case "on-read":
      return <Phone f={f} a={shotById(id).from + 2} />;
    case "visualized": {
      // a thought bubble over his desk with the three stickers in it
      const a = shotById(id).from, s = pop(f, a + 4, 10);
      return s <= 0 ? null : (
        <g transform={`translate(560,360) scale(${s})`}>
          <ellipse rx={330} ry={200} fill={CREAM} stroke={INK} strokeWidth={8} />
          <circle cx={-80} cy={250} r={34} fill={CREAM} stroke={INK} strokeWidth={6} />
          <circle cx={-120} cy={320} r={20} fill={CREAM} stroke={INK} strokeWidth={5} />
          <g transform="translate(-180,10) scale(0.9)"><House /></g>
          <g transform="translate(10,0) scale(0.9)"><Car /></g>
          <g transform="translate(190,10) scale(0.9)"><Briefcase /></g>
        </g>
      );
    }
    case "trusted":
      return <Rays x={540} y={160} o={0.5} f={f} r={1100} />;
    case "didnt-come": {
      const a = shotById(id).from;
      return <Label x={540} y={420} text="...nothing." size={74} o={ramp(f, a + 14, a + 24)} />;
    }
    case "map-half": {
      // level one appears and lights up; the two above it are a dashed outline with a "?", until "the full map"
      const a = shotById(id).from, full = ramp(f, EDIT.fullMap, EDIT.fullMap + 12);
      const half = pop(f, a + 6, 10);
      return (
        <>
          <Map f={f} b={[
            { shown: half, lit: 1 },
            { shown: half, lit: 0.6 * full, dashed: full < 0.5 },
            { shown: half, lit: 0.6 * full, dashed: full < 0.5 },
          ]} />
          <Label x={540} y={150} text={full < 0.5 ? "HALF THE TRUTH" : "THE FULL MAP"} size={70} s={pop(f, full < 0.5 ? a + 8 : EDIT.fullMap, 9)} />
        </>
      );
    }
    case "level-one": {
      // his wishes float up off him: bubbles of everything he wants
      const a = shotById(id).from, kinds = ["house", "car", "job", "heart", "coin", "car", "house"] as const;
      return (
        <>
          <Badge f={f} at={a + 2} text="LEVEL 1" color={LEVEL.attraction.color} y={210} />
          {kinds.map((k, i) => {
            const born = a + 6 + i * 7, t = f - born;
            if (t < 0) return null;
            const x = 160 + ((i * 263) % 760) + 30 * Math.sin(t / 9 + i), y = 1150 - t * 9;
            return <Bubble key={i} x={x} y={y} s={Math.min(1, t / 6) * (0.8 + 0.25 * ((i * 7) % 3) / 2)} k={k} o={y < 360 ? ramp(y, 260, 360) : 1} />;
          })}
          {f >= EDIT.desire && <Label x={540} y={330} text="you can DESIRE anything" size={52} s={pop(f, EDIT.desire, 8)} />}
        </>
      );
    }
    case "my-car": {
      const a = shotById(id).from;
      return (
        <g transform={`translate(540,360) scale(${pop(f, a + 6, 10)})`}>
          <rect x={-230} y={-120} width={460} height={240} rx={20} fill="none" stroke={CREAM} strokeWidth={8} strokeDasharray="30 20" />
          <g opacity={0.35}><Car c="#9A9A9A" /></g>
          <text x={0} y={30} textAnchor="middle" fontFamily={FONT} fontSize={180} fill={CREAM} stroke={INK} strokeWidth={14} paintOrder="stroke">?</text>
          <text x={0} y={170} textAnchor="middle" fontFamily={FONT} fontSize={40} fill={CREAM} stroke={INK} strokeWidth={7} paintOrder="stroke">PARKING: EMPTY</text>
        </g>
      );
    }
    case "level-two": {
      // the map again: level one dims, level two lights up and the camera of the map climbs to it
      const a = shotById(id).from, k = ramp(f, a + 2, a + 16);
      return (
        <>
          <Map f={f} focus={1} zoom={1 + 0.25 * k} b={[{ shown: 1, lit: 0.3 }, { shown: 1, lit: 0.3 + 0.7 * k }, { shown: 1, lit: 0.2 }]} />
          <Badge f={f} at={a + 4} text="LEVEL 2" color={LEVEL.karma.color} y={150} />
        </>
      );
    }
    case "gears": {
      // the big gear of PAST ACTIONS drives what arrives; the little gear of WANTING IT NOW spins on its own, connected
      // to nothing
      const a = shotById(id).from, t = f - a, s = pop(f, a + 2, 10);
      return (
        <g transform={`translate(540,640) scale(${s}) translate(-540,-640)`}>
          <Gear x={420} y={620} r={230} n={12} a={t * 1.2} c={LEVEL.karma.color} label="YOUR PAST ACTIONS" />
          <Gear x={760} y={330} r={110} n={8} a={-t * 2.6 * (230 / 110) / 2.2} c={LEVEL.karma.dark} />
          <Gear x={830} y={950} r={90} n={7} a={t * 14} c={LEVEL.attraction.color} label="WANTING IT NOW" o={0.95} />
        </g>
      );
    }
    case "want-now": {
      const a = shotById(id).from, v = 0.2 + 1.05 * ramp(f, a + 2, a + 30);
      return <Meter f={f} label="HOW BADLY YOU WANT IT" v={v} text={`${Math.round(v * 100)}%`} color={LEVEL.attraction.color} y={300} s={pop(f, a + 2, 8)} />;
    }
    case "never-comes": {
      const a = shotById(id).from, v = Math.min(0.99, 0.6 + 0.39 * ramp(f, a + 6, a + 40));
      return (
        <>
          <Meter f={f} label="YOUR ORDER" v={v} text={`ARRIVING... ${Math.round(v * 100)}%`} color={LEVEL.karma.color} y={300} s={pop(f, a + 4, 8)} />
          {f > a + 50 && <Label x={540} y={470} text="still loading" size={48} o={ramp(f, a + 50, a + 60)} />}
        </>
      );
    }
    case "friend": {
      // good things just fall on him: a house, a car and a job, raining down, and a sticker
      const a = shotById(id).from, kinds = ["house", "car", "job", "car", "house", "job"] as const;
      return (
        <>
          {kinds.map((k, i) => {
            const born = a + 4 + i * 5, t = f - born;
            if (t < 0) return null;
            const y = -120 + t * 26 - 0.15 * t * t * 0;
            if (y > 1150) return null;
            return <g key={i} transform={`translate(${170 + ((i * 331) % 760)},${y}) rotate(${(i % 2 ? 1 : -1) * t * 3}) scale(0.9)`}><Icon k={k} /></g>;
          })}
          <Label x={540} y={250} text="ZERO EFFORT" size={76} fill={LEVEL.love.color} rot={-6} s={pop(f, a + 8, 9)} />
        </>
      );
    }
    case "karma-stamp": {
      // "Karma. Not manifesting." — MANIFESTING, then a line through it, then the KARMA stamp slams on top
      const a = shotById(id).from, strike = ramp(f, EDIT.notManifesting, EDIT.notManifesting + 8);
      const stamp = f >= EDIT.karmaStamp ? Math.max(1, 2.4 - 1.4 * ramp(f, EDIT.karmaStamp, EDIT.karmaStamp + 5)) : 0;
      return (
        <>
          <g opacity={pop(f, a + 2, 8)}>
            <Label x={540} y={760} text="MANIFESTING" size={110} fill="#F2E3C6" />
            <line x1={150} y1={722} x2={150 + 780 * strike} y2={722} stroke="#D33A3A" strokeWidth={22} strokeLinecap="round" />
          </g>
          {stamp > 0 && (
            <g transform={`translate(540,520) rotate(-8) scale(${stamp})`}>
              <rect x={-300} y={-110} width={600} height={220} rx={24} fill="none" stroke="#D33A3A" strokeWidth={18} />
              <text y={50} textAnchor="middle" fontFamily={FONT} fontSize={150} fill="#D33A3A">KARMA</text>
            </g>
          )}
        </>
      );
    }
    case "unfair": {
      // a little rain cloud over his head
      const a = shotById(id).from, s = pop(f, L[11] + 10, 10);
      return s <= 0 ? null : (
        <g transform={`translate(560,330) scale(${s})`}>
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-120 + i * 60} y1={60 + ((f - a) * 9 + i * 37) % 160} x2={-130 + i * 60} y2={90 + ((f - a) * 9 + i * 37) % 160} stroke="#8FB7E0" strokeWidth={8} strokeLinecap="round" />)}
          <path d="M-190,40 C-230,40 -230,-30 -180,-30 C-180,-90 -90,-110 -60,-60 C-30,-120 80,-110 80,-40 C150,-60 190,30 140,40 Z" fill="#8A8F99" stroke={INK} strokeWidth={8} />
        </g>
      );
    }
    case "level-love": {
      // level three lights up gold, with light pouring off it
      const a = shotById(id).from, k = ramp(f, a + 6, a + 22);
      return (
        <>
          <Rays x={540} y={420} o={k} f={f} r={1000} />
          <Map f={f} focus={2} zoom={1 + 0.2 * k} b={[{ shown: 1, lit: 0.25 }, { shown: 1, lit: 0.3 }, { shown: 1, lit: 0.2 + 0.8 * k }]} />
          <Badge f={f} at={a + 8} text="LEVEL 3" color={LEVEL.love.color} y={140} />
        </>
      );
    }
    case "krishna":
    case "give":
    case "remove": {
      // warm motes of light drifting up through the field
      const motes = [];
      for (let i = 0; i < 18; i++) {
        const x = (i * 197) % 1080, y = 1200 - ((f * (1.2 + (i % 3) * 0.4) + i * 113) % 1100);
        motes.push(<circle key={i} cx={x + 20 * Math.sin(f / 20 + i)} cy={y} r={5 + (i % 4) * 2} fill="#FFE29A" opacity={0.55} />);
      }
      return <g>{motes}</g>;
    }
    case "override": {
      // the gears of karma again, and the golden hand of Love reaches in and turns the big one the other way
      const a = shotById(id).from, t = f - a, reach = ramp(f, a + 4, a + 26), turn = ramp(f, a + 26, a + 60);
      const ang = t * 1.2 * (1 - turn) - 60 * turn;
      return (
        <>
          <Rays x={900} y={200} o={0.6 * reach} f={f} r={900} />
          <Gear x={480} y={680} r={250} n={12} a={ang} c={LEVEL.karma.color} label="YOUR KARMA" />
          <Gear x={830} y={390} r={110} n={8} a={-ang * 2.2} c={LEVEL.karma.dark} />
          <Hand x={900 - 280 * reach} y={260 + 220 * reach} s={1.05} rot={-35 + 20 * turn} o={reach} />
          <Label x={540} y={190} text="OVERRIDE" size={86} fill={LEVEL.love.color} s={pop(f, say_override(), 9)} />
        </>
      );
    }
    case "stop": {
      // a megaphone, crossed out
      const a = shotById(id).from, s = pop(f, a + 4, 10);
      return s <= 0 ? null : (
        <g transform={`translate(800,320) scale(${s * 0.9})`}>
          <path d="M-120,-40 L40,-110 L40,110 L-120,40 Z" fill="#D88A2E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          <rect x={-170} y={-40} width={52} height={80} rx={10} fill="#D88A2E" stroke={INK} strokeWidth={8} />
          <circle r={170} fill="none" stroke="#D33A3A" strokeWidth={20} />
          <line x1={-120} y1={-120} x2={120} y2={120} stroke="#D33A3A" strokeWidth={20} strokeLinecap="round" />
        </g>
      );
    }
    case "act": return <Badge f={f} at={shotById(id).from + 2} text="ACT AS HE INSTRUCTS" color={LEVEL.karma.color} y={250} />;
    case "offer": return <Badge f={f} at={shotById(id).from + 2} text="OFFER THE RESULTS" color={LEVEL.attraction.color} y={250} />;
    case "let-love": {
      const a = shotById(id).from;
      return (
        <>
          <Rays x={540} y={120} o={ramp(f, a, a + 20)} f={f} r={1200} />
          <Badge f={f} at={a + 6} text="LET LOVE DECIDE" color={LEVEL.love.color} y={250} />
        </>
      );
    }
    case "full-map": {
      // the whole map, all three lit; on "The Secret" a sticker lands on level one, and on "the other two" the two
      // above it pulse
      const pulse = f >= EDIT.otherTwo ? 0.5 + 0.5 * Math.sin((f - EDIT.otherTwo) / 4) : 0;
      return (
        <>
          <Rays x={540} y={440} o={0.5} f={f} r={1000} />
          <Map f={f} b={[
            { shown: 1, lit: 1, mark: f >= EDIT.secret ? "THE SECRET" : undefined },
            { shown: 1, lit: 0.6 + 0.4 * pulse },
            { shown: 1, lit: 0.6 + 0.4 * pulse },
          ]} />
          {f >= EDIT.otherTwo && <Label x={540} y={150} text="LEVEL 1 OF 3" size={80} s={pop(f, EDIT.otherTwo + 6, 9)} />}
        </>
      );
    }
    default:
      return null;
  }
}
// the "override" word inside its line, kept apart so the switch above reads cleanly
const say_override = () => EDIT.override;

export const graphics = (F: number, st: FrameState): React.ReactNode => {
  const g = graphicsFor(F, st);
  if (!g) return null;
  return (
    <svg viewBox="0 0 1080 1920" width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
      {g}
    </svg>
  );
};

/** the end of each spoken line, exported for the cues so a sound can land on a graphic's beat */
export const LINE_ENDS = LE;
