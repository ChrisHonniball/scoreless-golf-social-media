/**
 * Post-processes lossless PNG frames captured via CDP into a grain-free .mp4
 * using ffmpeg. Preserves exact aspect ratio with zero stretching.
 */
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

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

export async function renderMp4FromFrames({
  frames,
  outMp4Path,
  preset = "phone-raw",
  theme = "dark",
  fps = 30,
  zoomCues = [],
  srcSize = { width: 786, height: 1318 },
}) {
  if (!frames || frames.length === 0) {
    throw new Error("No frames were captured during recording.");
  }

  await fs.mkdir(path.dirname(outMp4Path), { recursive: true });
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "sg-social-concat-"));
  const concatPath = path.join(tmpDir, "frames.txt");

  try {
    const lines = [];
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i];
      const dur =
        i < frames.length - 1
          ? Math.max(0.01, frames[i + 1].timestampSec - f.timestampSec)
          : 0.35;
      lines.push(`file '${f.file.replace(/'/g, "'\\''")}'`);
      lines.push(`duration ${dur.toFixed(6)}`);
    }
    lines.push(`file '${frames[frames.length - 1].file.replace(/'/g, "'\\''")}'`);
    await fs.writeFile(concatPath, lines.join("\n"));

    const zoomFilter = buildZoomFilter(zoomCues, srcSize.width, srcSize.height);
    const filters = [...(zoomFilter ? [zoomFilter] : [])];

    if (preset === "reels-crop") {
      filters.push(
        "scale=1080:1920:force_original_aspect_ratio=decrease:flags=lanczos",
        `pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=${theme === "dark" ? "0x0b1117" : "0xf5f7f6"}`,
      );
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
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}
