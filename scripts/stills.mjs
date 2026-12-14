// Render a handful of frames of a composition as PNGs, bundling ONCE (the CLI's `remotion still` re-bundles on
// every call, ~20 s each). For looking at a set or a shot while building it, before paying for a full render.
//   node scripts/stills.mjs <entry> <composition> <outdir> <frame> [frame ...] [--scale=0.5]
//   node scripts/stills.mjs shorts/sets/index.ts Sets out/stills 40 130 220 --scale=0.5
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const opts = Object.fromEntries(args.filter((a) => a.startsWith("--")).map((a) => a.slice(2).split("=")));
const [entry, id, outdir, ...frames] = args.filter((a) => !a.startsWith("--"));
if (!entry || !id || !outdir || !frames.length) {
  console.error("usage: node scripts/stills.mjs <entry> <composition> <outdir> <frame> [frame ...] [--scale=0.5]");
  process.exit(2);
}
const scale = Number(opts.scale ?? 0.5);
const browserExecutable = opts.browser ?? (fs.existsSync("/usr/bin/google-chrome") ? "/usr/bin/google-chrome" : null);
const chromiumOptions = { gl: "angle" };

fs.mkdirSync(outdir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve(entry), onProgress: () => {} });
const composition = await selectComposition({ serveUrl, id, browserExecutable, chromiumOptions });
for (const f of frames.map(Number)) {
  const output = path.join(outdir, `${id}_${String(f).padStart(4, "0")}.png`);
  const t = Date.now();
  await renderStill({ serveUrl, composition, frame: f, output, scale, browserExecutable, chromiumOptions, timeoutInMilliseconds: 120000 });
  console.log(`wrote ${output} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
}
