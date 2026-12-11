/**
 * Injects and drives the ScorelessGolf Home-screen circle tap overlay inside
 * a Playwright page. Matches PhoneDemo (`scoreless-golf-webapp`
 * `src/components/site/phone-demo.tsx`): a 32px soft dot that glides smoothly
 * (`500ms ease-in-out`) to each target, pulses on tap, drags to scroll, and
 * fades out when idle.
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
      75%, 100% { transform: scale(2); opacity: 0; }
    }
    #sg-social-tap {
      position: fixed;
      left: 50%;
      top: 50%;
      width: 32px;
      height: 32px;
      transform: translate(-50%, -50%);
      pointer-events: none;
      z-index: 2147483647;
      opacity: 0;
      transition: left 500ms ease-in-out, top 500ms ease-in-out, opacity 200ms ease-out;
    }
    #sg-social-tap.dragging {
      transition: opacity 200ms ease-out;
    }
    #sg-social-tap .sg-dot {
      position: absolute;
      inset: 0;
      border-radius: 9999px;
      background: color-mix(in srgb, var(--ink, #ffffff) 25%, transparent);
      box-shadow: 0 0 0 2px color-mix(in srgb, var(--ink, #ffffff) 40%, transparent);
      transform: scale(1);
      transition: transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    #sg-social-tap.tapping .sg-dot,
    #sg-social-tap.dragging .sg-dot {
      transform: scale(0.75);
    }
    #sg-social-tap .sg-ping {
      position: absolute;
      inset: 0;
      border-radius: 9999px;
      background: rgb(172 43 251 / 0.4);
      opacity: 0;
    }
    #sg-social-tap.tapping .sg-ping {
      opacity: 1;
      animation: sg-social-ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;
    }
    #sg-social-callout {
      position: fixed;
      left: 50%;
      width: min(86vw, 336px);
      transform: translateX(-50%) translateY(10px) scale(0.96);
      pointer-events: none;
      z-index: 2147483646;
      opacity: 0;
      padding: 11px 16px;
      border-radius: 16px;
      background: rgba(11, 17, 23, 0.88);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(172, 43, 251, 0.45);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.45), 0 0 24px rgba(172, 43, 251, 0.2);
      text-align: center;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      transition: opacity 220ms ease-out, transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
    }
    #sg-social-callout.pos-top {
      top: 76px;
    }
    #sg-social-callout.pos-bottom {
      bottom: 132px;
    }
    #sg-social-callout.visible {
      opacity: 1;
      transform: translateX(-50%) translateY(0) scale(1);
    }
    #sg-social-callout .sg-callout-title {
      color: #ffffff;
      font-size: 16px;
      font-weight: 700;
      letter-spacing: -0.01em;
      line-height: 1.25;
    }
    #sg-social-callout .sg-callout-sub {
      margin-top: 3px;
      color: rgba(255, 255, 255, 0.72);
      font-size: 12px;
      font-weight: 500;
      line-height: 1.3;
    }
  \`;

  let calloutTimer = null;

  function ensure() {
    if (!document.head.contains(style)) document.head.appendChild(style);
    let el = document.getElementById("sg-social-tap");
    if (!el && document.body) {
      el = document.createElement("div");
      el.id = "sg-social-tap";
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = '<span class="sg-dot"></span><span class="sg-ping"></span>';
      document.body.appendChild(el);
    }
    return el;
  }

  function ensureCallout() {
    if (!document.head.contains(style)) document.head.appendChild(style);
    let el = document.getElementById("sg-social-callout");
    if (!el && document.body) {
      el = document.createElement("div");
      el.id = "sg-social-callout";
      el.setAttribute("aria-hidden", "true");
      el.innerHTML = '<div class="sg-callout-title"></div><div class="sg-callout-sub"></div>';
      document.body.appendChild(el);
    }
    return el;
  }

  window.__sgTap = {
    moveTo(x, y) {
      const el = ensure();
      if (!el) return;
      el.classList.remove("dragging");
      if (el.style.opacity !== "1") {
        el.style.opacity = "1";
      }
      void el.offsetWidth;
      el.style.left = x + "px";
      el.style.top = y + "px";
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
    async dragScroll(deltaY, durationMs = 550) {
      const el = ensure();
      if (!el) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const x = vw * 0.5;
      const startY = deltaY >= 0 ? vh * 0.7 : vh * 0.34;
      const endY = deltaY >= 0 ? vh * 0.34 : vh * 0.7;

      el.classList.add("dragging");
      el.style.left = x + "px";
      el.style.top = startY + "px";
      el.style.opacity = "1";
      await new Promise((r) => setTimeout(r, 180));

      const startScroll = window.scrollY;
      const startTime = performance.now();

      await new Promise((resolve) => {
        function step(now) {
          const t = Math.min(1, (now - startTime) / durationMs);
          const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          const curY = startY + (endY - startY) * eased;
          el.style.top = curY + "px";
          window.scrollTo(0, startScroll + deltaY * eased);
          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            resolve();
          }
        }
        requestAnimationFrame(step);
      });

      el.classList.remove("dragging");
      el.style.opacity = "0";
    },
    showCallout({ text, subtext = "", position = "top", durationMs = 2200 }) {
      const el = ensureCallout();
      if (!el) return;
      if (calloutTimer) {
        clearTimeout(calloutTimer);
        calloutTimer = null;
      }
      el.classList.remove("pos-top", "pos-bottom", "visible");
      el.classList.add(position === "bottom" ? "pos-bottom" : "pos-top");
      el.querySelector(".sg-callout-title").textContent = text;
      const subEl = el.querySelector(".sg-callout-sub");
      subEl.textContent = subtext;
      subEl.style.display = subtext ? "block" : "none";
      void el.offsetWidth;
      el.classList.add("visible");
      if (durationMs > 0) {
        calloutTimer = setTimeout(() => {
          el.classList.remove("visible");
          calloutTimer = null;
        }, durationMs);
      }
    },
    hideCallout() {
      if (calloutTimer) {
        clearTimeout(calloutTimer);
        calloutTimer = null;
      }
      const el = document.getElementById("sg-social-callout");
      if (el) el.classList.remove("visible");
    },
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ensure, { once: true });
  } else {
    ensure();
  }
})();`;

export async function moveTapTo(page, x, y, glideMs = 520) {
  await page.evaluate(
    ({ x, y }) => {
      window.__sgTap?.moveTo(x, y);
    },
    { x, y },
  );
  await page.waitForTimeout(glideMs);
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

export async function showCallout(page, opts) {
  await page.evaluate((o) => {
    window.__sgTap?.showCallout(o);
  }, opts);
}

export async function hideCallout(page) {
  await page.evaluate(() => {
    window.__sgTap?.hideCallout();
  });
}
