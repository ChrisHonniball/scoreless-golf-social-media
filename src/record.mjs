/**
 * Records a scripted ScorelessGolf UI walkthrough with the Home-screen circle
 * tap animation using lossless PNG frames (CDP Page.startScreencast) and
 * outputs a grain-free .mp4.
 *
 * Usage:
 *   node src/record.mjs <storyboard.json> [--out out/clip.mp4] [--base-url http://localhost:3017] [--app-dir ../scoreless-golf-webapp]
 */
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { chromium } from "playwright";

import { DEFAULT_PRESET, getPreset } from "./presets.mjs";
import { renderMp4FromFrames } from "./render.mjs";
import { resetInProgressRounds } from "./reset-in-progress.mjs";
import { unwrapRecentTrophies } from "./reset-trophies.mjs";
import { ensureSimVenue } from "./seed-sim-venue.mjs";
import {
  dragScroll,
  hideTap,
  moveTapTo,
  pulseTap,
  releaseTap,
  TAP_INIT_SCRIPT,
} from "./tap-overlay.mjs";

const E2E_SECRET = process.env.E2E_AUTH_SECRET ?? "local-e2e-only-secret";

function parseArgs(argv) {
  const args = {
    storyboard: null,
    out: null,
    baseUrl: null,
    appDir: null,
    preset: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--out") args.out = argv[++i];
    else if (a === "--base-url") args.baseUrl = argv[++i];
    else if (a === "--app-dir") args.appDir = argv[++i];
    else if (a === "--preset") args.preset = argv[++i];
    else if (!a.startsWith("-") && !args.storyboard) args.storyboard = a;
  }
  if (!args.storyboard) {
    throw new Error("Usage: node src/record.mjs <storyboard.json> [--preset <name>]");
  }
  return args;
}

/** Deterministic small human offset within the inner 35% of a target box. */
function humanTapOffset(box, seed) {
  const rx = Math.sin(seed * 12.9898 + 1.23) * 0.5;
  const ry = Math.cos(seed * 78.233 + 4.56) * 0.5;
  return {
    cx: box.x + box.width * (0.5 + rx * 0.28),
    cy: box.y + box.height * (0.5 + ry * 0.22),
  };
}

function resolveLocator(page, target) {
  if (typeof target === "string") return page.locator(target).first();
  if (target && typeof target === "object") {
    if (target.role) {
      return page
        .getByRole(
          target.role,
          target.name ? { name: target.name, exact: Boolean(target.exact) } : undefined,
        )
        .first();
    }
    if (target.text) return page.getByText(target.text).first();
    if (target.label) return page.getByLabel(target.label).first();
  }
  throw new Error(`Invalid target selector: ${JSON.stringify(target)}`);
}

async function main() {
  const cli = parseArgs(process.argv.slice(2));
  const storyboardPath = path.resolve(cli.storyboard);
  const storyboard = JSON.parse(await fs.readFile(storyboardPath, "utf8"));

  const baseUrl = cli.baseUrl ?? process.env.SOCIAL_VIDEO_BASE_URL ?? "http://localhost:3017";
  const appDir = path.resolve(
    cli.appDir ?? process.env.SCORELESS_APP_DIR ?? "../scoreless-golf-webapp",
  );
  const preset = cli.preset ?? storyboard.preset ?? DEFAULT_PRESET;
  const theme = storyboard.theme ?? "dark";
  const fps = storyboard.fps ?? 30;
  const outMp4Path = path.resolve(cli.out ?? path.join("out", `${storyboard.name ?? "clip"}.mp4`));

  const vp = getPreset(preset);
  const tmpFramesDir = await fs.mkdtemp(path.join(os.tmpdir(), "sg-social-frames-"));

  const browser = await chromium.launch({
    channel: process.env.PW_CHROME_PATH ? undefined : "chromium",
    executablePath: process.env.PW_CHROME_PATH || undefined,
  });

  try {
    let storageState;
    if (storyboard.persona) {
      const authCtx = await browser.newContext({ baseURL: baseUrl });
      const res = await authCtx.request.post("/api/e2e/sign-in", {
        headers: { "x-e2e-secret": E2E_SECRET },
        data: { persona: storyboard.persona },
      });
      if (!res.ok()) {
        throw new Error(
          `Failed to sign in as "${storyboard.persona}" at ${baseUrl}/api/e2e/sign-in (status=${res.status()}). Is the app dev server running with E2E_AUTH_SECRET?`,
        );
      }
      const authJson = await res.json();
      if (storyboard.cleanInProgressRounds && authJson.userId) {
        await resetInProgressRounds(authJson.userId, appDir);
      }
      if (storyboard.unwrapTrophies && authJson.userId) {
        await unwrapRecentTrophies(authJson.userId, storyboard.unwrapTrophies, appDir);
      }
      if (storyboard.ensureSimVenue) {
        await ensureSimVenue(storyboard.ensureSimVenue, appDir);
      }
      storageState = await authCtx.storageState();
      await authCtx.close();
    }

    const context = await browser.newContext({
      baseURL: baseUrl,
      storageState,
      viewport: vp.viewport,
      deviceScaleFactor: vp.deviceScaleFactor,
      isMobile: vp.isMobile,
      hasTouch: vp.hasTouch,
      colorScheme: theme,
      reducedMotion: "no-preference",
      ...(storyboard.geolocation
        ? { geolocation: storyboard.geolocation, permissions: ["geolocation"] }
        : {}),
    });

    await context.addInitScript((t) => {
      try {
        localStorage.setItem("sg-theme", t);
        localStorage.setItem("sg-round-theme", t);
      } catch {
        // ignore
      }
    }, theme);
    await context.addInitScript(TAP_INIT_SCRIPT);

    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);

    const frames = [];
    const pendingWrites = [];
    let recording = false;

    cdp.on("Page.screencastFrame", (event) => {
      const sessionId = event.sessionId;
      if (!recording) {
        void cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
        return;
      }
      const idx = frames.length;
      const file = path.join(tmpFramesDir, `frame-${String(idx).padStart(5, "0")}.png`);
      frames.push({ file, timestampSec: event.metadata.timestamp ?? Date.now() / 1000 });
      const write = fs
        .writeFile(file, Buffer.from(event.data, "base64"))
        .then(() => cdp.send("Page.screencastFrameAck", { sessionId }).catch(() => {}));
      pendingWrites.push(write);
    });

    const startRecording = async () => {
      if (recording) return;
      recording = true;
      await cdp.send("Page.startScreencast", {
        format: "png",
        everyNthFrame: 1,
        maxWidth: vp.srcSize.width,
        maxHeight: vp.srcSize.height,
      });
    };

    let recordStartMs = 0;
    const zoomCues = [];
    const events = [];

    for (const [i, step] of storyboard.steps.entries()) {
      const nowSec = () => (recordStartMs ? (Date.now() - recordStartMs) / 1000 : 0);
      const curFrameIdx = () => Math.max(0, frames.length - 1);

      if (step.action === "goto") {
        await page.goto(step.path, { waitUntil: "domcontentloaded", timeout: 60_000 });
        if (i === 0) {
          await page.waitForTimeout(300);
          recordStartMs = Date.now();
          await startRecording();
        }
        events.push({ type: "goto", path: step.path, sec: nowSec(), frameIdx: curFrameIdx() });
        await page.waitForTimeout(step.wait ?? 800);
      } else {
        if (!recordStartMs) recordStartMs = Date.now();
        await startRecording();
        if (step.action === "pause") {
          await page.waitForTimeout(step.ms ?? 800);
        } else if (step.action === "hideTap") {
          await hideTap(page);
          await page.waitForTimeout(step.ms ?? 250);
        } else if (step.action === "scroll") {
          let deltaY = step.y ?? 300;
          if (step.target) {
            const loc = resolveLocator(page, step.target);
            const box = await loc.boundingBox();
            if (box) {
              deltaY = box.y + box.height / 2 - vp.viewport.height * 0.5;
            }
          }
          events.push({ type: "scroll", sec: nowSec(), frameIdx: curFrameIdx(), deltaY });
          await dragScroll(page, deltaY, step.durationMs ?? 520);
          await page.waitForTimeout(step.wait ?? 400);
        } else if (step.action === "tap") {
          const loc = resolveLocator(page, step.target);
          await loc.waitFor({ state: "visible", timeout: 15_000 });

          let box = await loc.boundingBox();
          if (!box) throw new Error(`Target has no bounding box: ${JSON.stringify(step.target)}`);

          const outOfView = !step.noScroll && (box.y < 70 || box.y + box.height > vp.viewport.height - 90);
          if (outOfView) {
            const deltaY = box.y + box.height / 2 - vp.viewport.height * 0.5;
            events.push({ type: "scroll", sec: nowSec(), frameIdx: curFrameIdx(), deltaY });
            await dragScroll(page, deltaY, 520);
            box = await loc.boundingBox();
            if (!box) throw new Error(`Target lost bounding box after scroll`);
          }

          const { cx, cy } = humanTapOffset(box, i + 1);

          if (step.zoom) {
            const startSec = nowSec();
            zoomCues.push({
              startSec,
              endSec: startSec + (step.zoom.durationMs ?? 2000) / 1000,
              scale: step.zoom.scale ?? 1.35,
              focusX: cx / vp.viewport.width,
              focusY: cy / vp.viewport.height,
            });
          }

          await moveTapTo(page, cx, cy, step.glideMs ?? 420);
          await pulseTap(page, step.pressMs ?? 100);
          events.push({
            type: "tap",
            sec: nowSec(),
            frameIdx: curFrameIdx(),
            label: step.label ?? (typeof step.target === "string" ? step.target : step.target.name ?? "tap"),
            xNorm: cx / vp.viewport.width,
            yNorm: cy / vp.viewport.height,
          });

          if (step.waitForUrl) {
            await Promise.all([
              page.waitForURL(step.waitForUrl, { timeout: 20_000 }),
              loc.click({ force: true }),
            ]);
            await page.waitForLoadState("load").catch(() => {});
            events.push({ type: "navigate", sec: nowSec(), frameIdx: curFrameIdx(), url: page.url() });
          } else {
            await loc.click({ force: true });
          }

          await releaseTap(page);
          if (!step.keepTap) await hideTap(page);
          await page.waitForTimeout(step.holdAfter ?? 480);
        } else if (step.action === "type") {
          const loc = resolveLocator(page, step.target);
          await loc.waitFor({ state: "visible", timeout: 15_000 });
          const box = await loc.boundingBox();
          if (box) {
            const cx = box.x + box.width / 2;
            const cy = box.y + box.height / 2;
            await moveTapTo(page, cx, cy, 480);
            await pulseTap(page, 200);
            events.push({
              type: "tap",
              sec: nowSec(),
              frameIdx: curFrameIdx(),
              label: step.label ?? (typeof step.target === "string" ? step.target : step.target.name ?? "type"),
              xNorm: cx / vp.viewport.width,
              yNorm: cy / vp.viewport.height,
            });
            await loc.click();
            await releaseTap(page);
            await hideTap(page);
          }
          await loc.pressSequentially(step.text, { delay: step.delay ?? 55 });
          await page.waitForTimeout(step.holdAfter ?? 450);
        } else {
          throw new Error(`Unknown storyboard action: ${step.action}`);
        }
      }
    }

    await hideTap(page);
    await page.waitForTimeout(300);

    recording = false;
    await cdp.send("Page.stopScreencast").catch(() => {});
    await Promise.all(pendingWrites);
    await context.close();

    console.log(`Captured ${frames.length} lossless PNG frames`);
    console.log(`Rendering ${preset} (${theme}) -> ${outMp4Path}…`);

    const { frameTimesSec } = await renderMp4FromFrames({
      frames,
      outMp4Path,
      preset,
      theme,
      fps,
      zoomCues,
      srcSize: vp.srcSize,
    });

    const syncedEvents = events.map(({ frameIdx, ...rest }) => ({
      ...rest,
      sec:
        typeof frameIdx === "number" && frameTimesSec[frameIdx] !== undefined
          ? Number(frameTimesSec[frameIdx].toFixed(3))
          : rest.sec,
    }));

    const eventsPath = outMp4Path.replace(/\.mp4$/i, ".events.json");
    await fs.writeFile(
      eventsPath,
      JSON.stringify({ preset, theme, fps, events: syncedEvents }, null, 2),
    );
    console.log(`Done: ${outMp4Path} (events: ${eventsPath})`);
  } finally {
    await browser.close();
    await fs.rm(tmpFramesDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
