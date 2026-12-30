/**
 * Composites a clean organic ScorelessGolf UI plate (.mp4 + .events.json) into
 * a 3D motion-graphics TikTok/Reels promo using Remotion.
 *
 * Usage:
 *   node src/compose-promo.mjs out/plate.mp4 [--out out/promo.mp4]
 */
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

import { normalizeLoudness } from "./loudness.mjs";
import { ensureSfx } from "./sfx.mjs";

const execFileAsync = promisify(execFile);

function parseArgs(argv) {
  const args = {
    plate: null,
    out: null,
    composition: "ScorelessPromo",
    variant: null,
    copyPreset: null,
    countdown: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") args.out = argv[++i];
    else if (a === "--composition") args.composition = argv[++i];
    else if (a === "--variant") args.variant = argv[++i];
    else if (a === "--copy-preset") args.copyPreset = argv[++i];
    else if (a === "--countdown") args.countdown = true;
    else if (!a.startsWith("-") && !args.plate) args.plate = a;
  }
  if (!args.plate) {
    throw new Error(
      "Usage: node src/compose-promo.mjs <plate.mp4> [--out out/promo.mp4] [--composition ScorelessPromo] [--variant works-in-sim] [--copy-preset name] [--countdown]",
    );
  }
  return args;
}

async function probeVideo(videoPath) {
  const { stdout } = await execFileAsync("ffprobe", [
    "-v",
    "error",
    "-select_streams",
    "v:0",
    "-show_entries",
    "stream=width,height,duration",
    "-of",
    "json",
    videoPath,
  ]);
  const stream = JSON.parse(stdout).streams[0];
  return {
    width: Number(stream.width),
    height: Number(stream.height),
    durationSec: Number(stream.duration),
  };
}

async function main() {
  const cli = parseArgs(process.argv.slice(2));
  const platePath = path.resolve(cli.plate);
  const eventsPath = platePath.replace(/\.mp4$/i, ".events.json");
  const outPath = path.resolve(
    cli.out ?? platePath.replace(/\.mp4$/i, "-promo.mp4"),
  );

  const meta = await probeVideo(platePath);
  let events = [];
  try {
    const parsed = JSON.parse(await fs.readFile(eventsPath, "utf8"));
    events = parsed.events ?? [];
  } catch {
    // optional events file
  }

  const sfxDir = await ensureSfx();
  const publicDir = await fs.mkdtemp(path.join(os.tmpdir(), "sg-remotion-pub-"));

  try {
    await fs.copyFile(platePath, path.join(publicDir, "plate.mp4"));
    await fs.mkdir(path.join(publicDir, "sfx"), { recursive: true });
    for (const file of await fs.readdir(sfxDir)) {
      await fs.copyFile(path.join(sfxDir, file), path.join(publicDir, "sfx", file));
    }
    const brandDir = path.resolve("assets/brand");
    await fs.mkdir(path.join(publicDir, "brand"), { recursive: true });
    for (const file of await fs.readdir(brandDir)) {
      await fs.copyFile(path.join(brandDir, file), path.join(publicDir, "brand", file));
    }
    const musicDir = path.resolve("assets/music");
    try {
      const musicFiles = await fs.readdir(musicDir);
      await fs.mkdir(path.join(publicDir, "music"), { recursive: true });
      for (const file of musicFiles) {
        await fs.copyFile(path.join(musicDir, file), path.join(publicDir, "music", file));
      }
    } catch {
      // optional music directory
    }

    const entry = path.resolve("src/remotion/index.ts");
    console.log("Bundling Remotion composition…");
    const serveUrl = await bundle({
      entryPoint: entry,
      publicDir,
    });

    const inputProps = {
      plateFile: "plate.mp4",
      plateDurationSec: meta.durationSec,
      plateWidth: meta.width,
      plateHeight: meta.height,
      events,
      ...(cli.variant ? { variant: cli.variant } : {}),
      ...(cli.copyPreset ? { copyPreset: cli.copyPreset } : {}),
      endCard: cli.countdown ? "countdown" : "live",
    };

    const composition = await selectComposition({
      serveUrl,
      id: cli.composition,
      inputProps,
    });

    console.log(
      `Rendering ${composition.width}x${composition.height} (${composition.durationInFrames} frames) -> ${outPath}`,
    );
    await renderMedia({
      composition,
      serveUrl,
      codec: "h264",
      crf: 16,
      outputLocation: outPath,
      inputProps,
    });
    const loudness = await normalizeLoudness(outPath);
    console.log(`Done: ${outPath} (${loudness.lufs} LUFS, peak ${loudness.peak} dBFS)`);
  } finally {
    await fs.rm(publicDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
