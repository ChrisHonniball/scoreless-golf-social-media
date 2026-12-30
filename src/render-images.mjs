/**
 * Renders 4 crisp 4:5 (1080x1350) static social image posts from existing
 * recorded UI plates using Remotion's renderStill.
 */
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const execFileAsync = promisify(execFile);

const POSTS = [
  {
    out: "exports/beta-launch/images/post-4x5-bad-hole.png",
    plate: "out/tiktok-setup-play-plate.mp4",
    seekSec: 9.2,
    eyebrow: "Mental Reset",
    headline: "Remember the pure 7-iron.",
    subline: "Your wins, every hole.",
    accent: "#10b981",
  },
  {
    out: "exports/beta-launch/images/post-4x5-sim-season.png",
    plate: "out/tiktok-xgolf-sim-plate.mp4",
    seekSec: 10.5,
    eyebrow: "Simulator Mode",
    headline: "Works in the sim too.",
    subline: "At home or at a venue like X-Golf.",
    accent: "#ac2bfb",
  },
  {
    out: "exports/beta-launch/images/post-4x5-light-twilight.png",
    plate: "out/tiktok-light-course-plate.mp4",
    seekSec: 9.5,
    eyebrow: "Twilight 9",
    headline: "Not every round is about the number.",
    subline: "Capture your shining moments.",
    accent: "#10b981",
  },
  {
    out: "exports/beta-launch/images/post-4x5-career-trophies.png",
    plate: "out/tiktok-career-trophies-plate.mp4",
    seekSec: 8.4,
    eyebrow: "Trophies",
    headline: "Every milestone gets celebrated.",
    subline: "Works alongside your scorecard.",
    accent: "#ac2bfb",
  },
];

const PLANS_POST = { out: "exports/beta-launch/images/post-4x5-plans.png", composition: "PlansPost" };

/** Usage: node src/render-images.mjs [out-dir] [name ...] (default: every post into exports/). */
async function main() {
  const [outDir, ...names] = process.argv.slice(2);
  const posts = [...POSTS, PLANS_POST].filter((p) => !names.length || names.includes(path.basename(p.out, ".png")));
  const publicDir = await fs.mkdtemp(path.join(os.tmpdir(), "sg-remotion-img-"));
  try {
    const brandDir = path.resolve("assets/brand");
    await fs.mkdir(path.join(publicDir, "brand"), { recursive: true });
    for (const file of await fs.readdir(brandDir)) {
      await fs.copyFile(path.join(brandDir, file), path.join(publicDir, "brand", file));
    }

    for (let i = 0; i < posts.length; i++) {
      const p = posts[i];
      if (!p.plate) continue;
      await execFileAsync("ffmpeg", [
        "-y",
        "-ss",
        String(p.seekSec),
        "-i",
        path.resolve(p.plate),
        "-vframes",
        "1",
        path.join(publicDir, `screen-${i}.png`),
      ]);
    }

    const serveUrl = await bundle({
      entryPoint: path.resolve("src/remotion/index.ts"),
      publicDir,
    });

    for (let i = 0; i < posts.length; i++) {
      const p = posts[i];
      const outPath = path.resolve(outDir ? path.join(outDir, path.basename(p.out)) : p.out);
      await fs.mkdir(path.dirname(outPath), { recursive: true });
      const inputProps = {
        screenshotFile: `screen-${i}.png`,
        eyebrow: p.eyebrow,
        headline: p.headline,
        subline: p.subline,
        accent: p.accent,
      };
      const composition = await selectComposition({
        serveUrl,
        id: p.composition ?? "ImagePost",
        inputProps,
      });
      await renderStill({
        composition,
        serveUrl,
        output: outPath,
        inputProps,
      });
      console.log(`Rendered ${outPath}`);
    }
  } finally {
    await fs.rm(publicDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
