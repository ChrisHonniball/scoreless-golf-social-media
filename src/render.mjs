/**
 * Post-processes lossless PNG frames captured via CDP into a grain-free .mp4
 * using ffmpeg. Preserves exact aspect ratio with zero stretching.
 */
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import { DEFAULT_PRESET, getPreset } from "./presets.mjs";

const execFileAsync = promisify(execFile);

function buildZoomFilter(zoomCues, srcW, srcH) {
  if (!zoomCues || zoomCues.length === 0) return null;

  let scaleExpr = "1";
  let fxExpr = "0.5";
  let fyExpr = "0.5";

  for (const cue of zoomCues) {
    const ramp = cue.rampSec ?? 0.45;
    const s = cue.startSec.toFixed(3);
    const sIn = (cue.startSec + ramp).toFixed(3);
    const eOut = Math.max(cue.startSec + ramp, cue.endSec - ramp).toFixed(3);
    const e = cue.endSec.toFixed(3);
    const targetScale = cue.scale ?? 1.35;
    const fx = cue.focusX ?? 0.5;
    const fy = cue.focusY ?? 0.5;

    const wExpr = `if(between(t,${s},${sIn}),(t-${s})/${ramp.toFixed(3)},if(between(t,${sIn},${eOut}),1,if(between(t,${eOut},${e}),(${e}-t)/${ramp.toFixed(3)},0)))`;
    scaleExpr = `(${scaleExpr}+(${(targetScale - 1).toFixed(4)})*(${wExpr}))`;
    fxExpr = `(${fxExpr}+(${(fx - 0.5).toFixed(4)})*(${wExpr}))`;
    fyExpr = `(${fyExpr}+(${(fy - 0.5).toFixed(4)})*(${wExpr}))`;
  }

  const cw = `trunc(${srcW}/(${scaleExpr})/2)*2`;
  const ch = `trunc(${srcH}/(${scaleExpr})/2)*2`;
  const cx = `max(0,min(${srcW}-(${cw}),trunc((${srcW}*(${fxExpr}))-(${cw})/2)))`;
  const cy = `max(0,min(${srcH}-(${ch}),trunc((${srcH}*(${fyExpr}))-(${ch})/2)))`;

  return `crop=w='${cw}':h='${ch}':x='${cx}':y='${cy}',scale=${srcW}:${srcH}:flags=lanczos`;
}

async function readPngSize(filePath) {
  const fh = await fs.open(filePath, "r");
  try {
    const buf = Buffer.alloc(24);
    await fh.read(buf, 0, 24, 0);
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  } finally {
    await fh.close();
  }
}

export async function renderMp4FromFrames({
  frames,
  outMp4Path,
  preset = DEFAULT_PRESET,
  theme = "dark",
  fps = 30,
  zoomCues = [],
  srcSize = getPreset(DEFAULT_PRESET).srcSize,
}) {
  if (!frames || frames.length === 0) {
    throw new Error("No frames were captured during recording.");
  }

  await fs.mkdir(path.dirname(outMp4Path), { recursive: true });
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "sg-social-concat-"));
  const concatPath = path.join(tmpDir, "frames.txt");

  try {
    const lines = [];
    const frameTimesSec = [];
    let t = 0;
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i];
      frameTimesSec.push(t);
      const dur =
        i < frames.length - 1
          ? Math.max(0.01, frames[i + 1].timestampSec - f.timestampSec)
          : 0.35;
      t += dur;
      lines.push(`file '${f.file.replace(/'/g, "'\\''")}'`);
      lines.push(`duration ${dur.toFixed(6)}`);
    }
    lines.push(`file '${frames[frames.length - 1].file.replace(/'/g, "'\\''")}'`);
    await fs.writeFile(concatPath, lines.join("\n"));

    const actualSrcSize = await readPngSize(frames[0].file).catch(() => srcSize);
    const zoomFilter = buildZoomFilter(zoomCues, actualSrcSize.width, actualSrcSize.height);
    const filters = [...(zoomFilter ? [zoomFilter] : [])];

    const { outputSize } = getPreset(preset);
    if (outputSize) {
      filters.push(`scale=${outputSize.width}:${outputSize.height}:flags=lanczos`);
    }
    filters.push("scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=lanczos", "setsar=1");

    const args = [
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      concatPath,
      "-fps_mode",
      "cfr",
      "-r",
      String(fps),
      "-vf",
      filters.join(","),
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "12",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      outMp4Path,
    ];

    await execFileAsync("ffmpeg", args, { maxBuffer: 20 * 1024 * 1024 });
    return { frameTimesSec };
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}
