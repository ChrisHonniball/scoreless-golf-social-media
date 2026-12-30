/**
 * Normalizes a rendered video's audio to -16 LUFS with peaks at or under -1 dB,
 * then measures the result and throws if it missed.
 */
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const TARGET = "loudnorm=I=-16:TP=-2:LRA=11";

async function ffmpeg(args) {
  const { stderr } = await execFileAsync("ffmpeg", ["-hide_banner", "-nostats", "-y", ...args], {
    maxBuffer: 20 * 1024 * 1024,
  });
  return stderr;
}

export async function normalizeLoudness(file) {
  const first = await ffmpeg(["-i", file, "-af", `${TARGET}:print_format=json`, "-f", "null", "-"]);
  const m = JSON.parse(first.slice(first.lastIndexOf("{"), first.lastIndexOf("}") + 1));
  const tmp = file.replace(/\.mp4$/i, ".loudnorm.mp4");
  const filter = `${TARGET}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`;
  await ffmpeg([
    "-i", file, "-af", filter, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
    "-ar", "48000", "-movflags", "+faststart", tmp,
  ]);
  await fs.rename(tmp, file);

  const check = await ffmpeg(["-i", file, "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const summary = check.slice(check.lastIndexOf("Summary:"));
  const lufs = Number(summary.match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
  const peak = Number(summary.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
  if (!(Math.abs(lufs + 16) <= 1 && peak <= -1)) {
    throw new Error(`Loudness out of range for ${file}: ${lufs} LUFS, peak ${peak} dBFS`);
  }
  return { lufs, peak };
}
