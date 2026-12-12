/**
 * Injects and drives an organic thumb-interaction overlay inside a Playwright
 * page: curved quadratic-Bezier glide arcs, slight human off-center tap
 * jitter, and iOS-style momentum flick scrolling.
 */

export const TAP_INIT_SCRIPT = `(() => {
  if (window.__sgSocialTapInstalled) return;
  window.__sgSocialTapInstalled = true;

  const style = document.createElement("style");
  style.textContent = \`
    nextjs-portal {
      display: none !important;
    }
    @keyframes sg-social-ping {
      75%, 100% { transform: scale(2.15); opacity: 0; }
    }
    #sg-social-tap {
      position: fixed;
      inset: auto;
      left: 50%;
      top: 72%;
      width: 34px;
      height: 34px;
      margin: 0;
      padding: 0;
      border: none;
      background: transparent;
      overflow: visible;
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 2147483647;
      opacity: 0;
      transition: opacity 180ms ease-out;
    }
    #sg-social-tap .sg-dot {
      position: absolute;
      inset: 0;
      border-radius: 9999px;
      background: color-mix(in srgb, var(--ink, #ffffff) 26%, transparent);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--ink, #ffffff) 44%, transparent);
      transform: scale(1);
      transition: transform 140ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    #sg-social-tap.tapping .sg-dot,
    #sg-social-tap.dragging .sg-dot {
      transform: scale(0.72);
    }
    #sg-social-tap .sg-ping {
      position: absolute;
      inset: 0;
      border-radius: 9999px;
      background: rgb(172 43 251 / 0.45);
      opacity: 0;
    }
    #sg-social-tap.tapping .sg-ping {
      opacity: 1;
      animation: sg-social-ping 0.85s cubic-bezier(0, 0, 0.2, 1) infinite;
    }
  \`;

  let curX = window.innerWidth * 0.56;
  let curY = window.innerHeight * 0.72;
  let moveAnim = 0;

  function promoteTopLayer(el) {
    if (!el || typeof el.showPopover !== "function") return;
    try {
      if (el.matches(":popover-open")) el.hidePopover();
      el.showPopover();
    } catch {}
  }

  function ensure() {
    if (!document.head.contains(style)) document.head.appendChild(style);
    let el = document.getElementById("sg-social-tap");
    if (!el && document.body) {
      el = document.createElement("div");
      el.id = "sg-social-tap";
      el.setAttribute("aria-hidden", "true");
      el.setAttribute("popover", "manual");
      el.innerHTML = '<span class="sg-dot"></span><span class="sg-ping"></span>';
      el.style.left = curX + "px";
      el.style.top = curY + "px";
      document.body.appendChild(el);
    }
    promoteTopLayer(el);
    return el;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  window.__sgTap = {
    async moveTo(targetX, targetY, durationMs = 420) {
      const el = ensure();
      if (!el) return;
      moveAnim++;
      const myAnim = moveAnim;
      el.classList.remove("dragging");
      el.style.opacity = "1";

      const sx = curX;
      const sy = curY;
      const dx = targetX - sx;
      const dy = targetY - sy;
      // Right-handed thumb arc: bow slightly outward to the right/down
      const dist = Math.hypot(dx, dy);
      const bow = Math.min(44, Math.max(12, dist * 0.18));
      const cx = (sx + targetX) * 0.5 + (dy >= 0 ? bow : -bow * 0.6);
      const cy = (sy + targetY) * 0.5 + bow * 0.45;

      const start = performance.now();
      await new Promise((resolve) => {
        function frame(now) {
          if (myAnim !== moveAnim) return resolve();
          const t = Math.min(1, (now - start) / Math.max(80, durationMs));
          const u = easeInOutCubic(t);
          const inv = 1 - u;
          curX = inv * inv * sx + 2 * inv * u * cx + u * u * targetX;
          curY = inv * inv * sy + 2 * inv * u * cy + u * u * targetY;
          el.style.left = curX.toFixed(1) + "px";
          el.style.top = curY.toFixed(1) + "px";
          if (t < 1) requestAnimationFrame(frame);
          else resolve();
        }
        requestAnimationFrame(frame);
      });
    },
    setTapping(active) {
      const el = ensure();
      if (!el) return;
      el.classList.toggle("tapping", Boolean(active));
    },
    hide() {
      const el = ensure();
      if (!el) return;
      el.classList.remove("tapping", "dragging");
      el.style.opacity = "0";
    },
    async dragScroll(deltaY, durationMs = 520) {
      const el = ensure();
      if (!el) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const startX = vw * 0.54;
      const startY = deltaY >= 0 ? vh * 0.68 : vh * 0.34;
      const flickEndY = deltaY >= 0 ? vh * 0.42 : vh * 0.60;

      // Move thumb to natural scroll starting zone first
      await window.__sgTap.moveTo(startX, startY, 220);

      el.classList.add("dragging");
      el.style.opacity = "1";
      await new Promise((r) => setTimeout(r, 70));

      const startScroll = window.scrollY;
      const flickMs = Math.round(durationMs * 0.48);
      const coastMs = Math.round(durationMs * 0.65);
      const flickScroll = deltaY * 0.62;
      const coastScroll = deltaY - flickScroll;

      // Phase 1: thumb flicks the screen
      const t0 = performance.now();
      await new Promise((resolve) => {
        function step(now) {
          const t = Math.min(1, (now - t0) / flickMs);
          const u = easeOutCubic(t);
          curX = startX - u * 10;
          curY = startY + (flickEndY - startY) * u;
          el.style.left = curX.toFixed(1) + "px";
          el.style.top = curY.toFixed(1) + "px";
          window.scrollTo(0, startScroll + flickScroll * u);
          if (t < 1) requestAnimationFrame(step);
          else resolve();
        }
        requestAnimationFrame(step);
      });

      // Phase 2: thumb lifts off while page coasts with iOS-like momentum
      el.classList.remove("dragging");
      el.style.opacity = "0";

      const t1 = performance.now();
      await new Promise((resolve) => {
        function coast(now) {
          const t = Math.min(1, (now - t1) / coastMs);
          const u = 1 - Math.pow(1 - t, 3.2);
          window.scrollTo(0, startScroll + flickScroll + coastScroll * u);
          if (t < 1) requestAnimationFrame(coast);
          else resolve();
        }
        requestAnimationFrame(coast);
      });
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensure, { once: true });
  } else {
    ensure();
  }
})();`;

export async function moveTapTo(page, x, y, glideMs = 420) {
  await page.evaluate(
    ({ x, y, glideMs }) => window.__sgTap?.moveTo(x, y, glideMs),
    { x, y, glideMs },
  );
}

export async function pulseTap(page, pressMs = 240) {
  await page.evaluate(() => {
    window.__sgTap?.setTapping(true);
  });
  await page.waitForTimeout(pressMs);
}

export async function releaseTap(page) {
  await page.evaluate(() => {
    window.__sgTap?.setTapping(false);
  });
}

export async function hideTap(page) {
  await page.evaluate(() => {
    window.__sgTap?.hide();
  });
}

export async function dragScroll(page, deltaY, durationMs = 550) {
  await page.evaluate(
    ({ deltaY, durationMs }) => window.__sgTap?.dragScroll(deltaY, durationMs),
    { deltaY, durationMs },
  );
  await page.waitForTimeout(180);
}
