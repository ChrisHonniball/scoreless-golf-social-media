import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

import { END_CARDS } from "./copy-presets";

/** Numbers match scorelessgolf.com/pricing (checked 2026-12-30). */
const PLANS = [
  {
    name: "Amateur",
    tagline: "Play and celebrate.",
    accent: "#94a3b8",
    lines: ["6 Wins & Grades", "2 Game Focus goals", "Trends over your last 5 rounds"],
  },
  {
    name: "Club Pro",
    tagline: "Customize what you track.",
    accent: "#10b981",
    lines: ["15 Wins & Grades", "6 Game Focus goals", "Trends over your last 25 rounds"],
  },
  {
    name: "Tour Pro",
    tagline: "Zero limits.",
    accent: "#ac2bfb",
    lines: ["Unlimited Wins & Grades", "Unlimited Game Focus goals", "Full-career trends"],
  },
];

const FONT = 'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif';

/** 4:5 (1080x1350) image post: what's in each plan. */
export const PlansPost: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#060d11", fontFamily: FONT, color: "#ffffff" }}>
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 22% 18%, rgba(16, 185, 129, 0.25), transparent 55%), radial-gradient(circle at 82% 80%, rgba(172, 43, 251, 0.24), transparent 55%)",
      }}
    />
    <AbsoluteFill style={{ padding: "64px 64px 56px", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ fontSize: 68, fontWeight: 900, letterSpacing: "-0.03em" }}>Pick your plan.</div>
      {PLANS.map((plan) => (
        <div
          key={plan.name}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "26px 40px",
            borderRadius: 32,
            background: "rgba(8, 14, 20, 0.92)",
            border: `2px solid ${plan.accent}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 18, marginBottom: 12 }}>
            <div style={{ fontSize: 44, fontWeight: 900 }}>{plan.name}</div>
            <div style={{ fontSize: 26, fontWeight: 700, color: plan.accent }}>{plan.tagline}</div>
          </div>
          {plan.lines.map((line) => (
            <div key={line} style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.5 }}>
              {line}
            </div>
          ))}
        </div>
      ))}
      <div style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <Img src={staticFile("brand/scorelessgolf-logo.svg")} style={{ width: 52, height: 52 }} />
          <Img src={staticFile("brand/scorelessgolf-wordmark-dark.svg")} style={{ height: 36 }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
          <div style={{ color: "#e9b3ff", fontSize: 18, fontWeight: 800 }}>{END_CARDS.live.badge}</div>
          <div
            style={{
              padding: "13px 30px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #10b981, #059669)",
              fontSize: 24,
              fontWeight: 900,
            }}
          >
            {END_CARDS.live.cta}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
