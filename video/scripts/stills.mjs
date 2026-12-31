// Renders check frames for every scene into out/stills/. Usage: node scripts/stills.mjs [sceneId...]
// Uses the installed Microsoft Edge so no browser download is needed.
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const only = process.argv.slice(2);

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const ids = ["s01-hook", "s02-pain", "s03-turn", "s04-reveal", "s05-services", "s06-track", "s07-ai", "s08-guest", "s09-staff", "s10-trust", "s11-end"];
for (const id of ids) {
  if (only.length && !only.includes(id)) continue;
  const comp = await selectComposition({ serveUrl, id, browserExecutable: EDGE });
  for (const p of [0.45, 0.9]) {
    const frame = Math.floor(comp.durationInFrames * p);
    const output = `out/stills/${id}-${Math.round(p * 100)}.png`;
    await renderStill({ composition: comp, serveUrl, output, frame, browserExecutable: EDGE, scale: 0.5 });
    console.log("rendered", output);
  }
}
