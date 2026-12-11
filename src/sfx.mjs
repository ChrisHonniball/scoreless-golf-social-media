/**
 * Generates clean, tactile UI sound effects as 16-bit 44.1kHz mono WAV files
 * in assets/sfx/ so Remotion promos have crisp, zero-dependency audio.
 */
import fs from "node:fs/promises";
import path from "node:path";

const SAMPLE_RATE = 44100;

function writeWav(samples) {
  const numSamples = samples.length;
  const buf = Buffer.alloc(44 + numSamples * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + numSamples * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(numSamples * 2, 40);
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  return buf;
}

function genTap() {
  const dur = 0.065;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 280 * Math.exp(-t * 45) + 85;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 68);
    out[i] = Math.sin(phase) * env * 0.55;
  }
  return out;
}

function genWin() {
  const dur = 0.42;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const n1 = Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 11);
    const t2 = Math.max(0, t - 0.065);
    const n2 = t >= 0.065 ? Math.sin(2 * Math.PI * 1318.5 * t2) * Math.exp(-t2 * 9) : 0;
    out[i] = (n1 * 0.35 + n2 * 0.42);
  }
  return out;
}

function genWhoosh() {
  const dur = 0.28;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  let lp = 0;
  let hp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / dur / SAMPLE_RATE;
    const noise = Math.random() * 2 - 1;
    lp = lp * 0.88 + noise * 0.12;
    hp = lp - hp * 0.65;
    const env = Math.sin(Math.PI * t) ** 1.6;
    out[i] = hp * env * 0.4;
  }
  return out;
}

function genHook() {
  const dur = 0.22;
  const n = Math.floor(SAMPLE_RATE * dur);
  const out = new Float32Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 135 * Math.exp(-t * 16) + 46;
    phase += (2 * Math.PI * freq) / SAMPLE_RATE;
    const env = Math.exp(-t * 14);
    out[i] = Math.sin(phase) * env * 0.65;
  }
  return out;
}

export async function ensureSfx(outDir = path.resolve("assets/sfx")) {
  await fs.mkdir(outDir, { recursive: true });
  await Promise.all([
    fs.writeFile(path.join(outDir, "tap.wav"), writeWav(genTap())),
    fs.writeFile(path.join(outDir, "win.wav"), writeWav(genWin())),
    fs.writeFile(path.join(outDir, "whoosh.wav"), writeWav(genWhoosh())),
    fs.writeFile(path.join(outDir, "hook.wav"), writeWav(genHook())),
  ]);
  return outDir;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  ensureSfx().then((d) => console.log(`Generated SFX in ${d}`));
}
