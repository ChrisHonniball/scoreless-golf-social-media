import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";

import { END_CARDS } from "./copy-presets";

export type ImagePostProps = {
  screenshotFile: string;
  eyebrow: string;
  headline: string;
  subline: string;
  accent?: string;
};

/**
 * Crisp 4:5 (1080x1350) static social post card pairing an editorial headline,
 * hardware-framed app screenshot, and unboxed ScorelessGolf logo + wordmark.
 */
export const ImagePost: React.FC<ImagePostProps> = ({
  screenshotFile,
  eyebrow,
  headline,
  subline,
  accent = "#10b981",
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#060d11", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 22% 18%, rgba(16, 185, 129, 0.25), transparent 55%), radial-gradient(circle at 82% 80%, rgba(172, 43, 251, 0.24), transparent 55%)",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      {/* Top Editorial Copy */}
      <div
        style={{
          position: "absolute",
          top: 56,
          left: 64,
          right: 64,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        }}
      >
        <div
          style={{
            marginBottom: 12,
            padding: "6px 18px",
            borderRadius: 999,
            background: `${accent}24`,
            border: `1.5px solid ${accent}`,
            color: accent === "#10b981" ? "#6ee7b7" : "#e9b3ff",
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            fontSize: 48,
            fontWeight: 900,
            letterSpacing: "-0.03em",
            lineHeight: 1.06,
            color: "#ffffff",
            textShadow: "0 10px 30px rgba(0,0,0,0.65)",
          }}
        >
          {headline}
        </div>
        <div
          style={{
            marginTop: 10,
            fontSize: 28,
            fontWeight: 700,
            color: "#6ee7b7",
          }}
        >
          {subline}
        </div>
      </div>

      {/* Hardware Phone Frame */}
      <div
        style={{
          position: "absolute",
          top: 292,
          left: "50%",
          transform: "translateX(-50%)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -32,
            borderRadius: 64,
            background:
              "radial-gradient(circle, rgba(16,185,129,0.38), rgba(172,43,251,0.22), transparent 72%)",
            filter: "blur(48px)",
          }}
        />
        <div
          style={{
            position: "relative",
            boxSizing: "border-box",
            width: 420,
            height: 874,
            padding: 11,
            borderRadius: 48,
            background: "linear-gradient(155deg, #323e4a 0%, #10161d 48%, #222c36 100%)",
            border: "1.5px solid rgba(255, 255, 255, 0.22)",
            boxShadow:
              "0 40px 100px rgba(0,0,0,0.78), inset 0 0 0 1px rgba(255,255,255,0.08)",
          }}
        >
          <div
            style={{
              width: "100%",
              height: "100%",
              borderRadius: 38,
              overflow: "hidden",
              background: "#0b1117",
            }}
          >
            <Img
              src={staticFile(screenshotFile)}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Brand Lockup */}
      <div
        style={{
          position: "absolute",
          bottom: 48,
          left: 64,
          right: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            filter: "drop-shadow(0 8px 24px rgba(0,0,0,0.7))",
          }}
        >
          <Img
            src={staticFile("brand/scorelessgolf-logo.svg")}
            style={{ width: 52, height: 52 }}
          />
          <Img
            src={staticFile("brand/scorelessgolf-wordmark-dark.svg")}
            style={{ height: 36, width: "auto" }}
          />
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
        <div style={{ color: "#e9b3ff", fontSize: 18, fontWeight: 800, letterSpacing: "0.04em" }}>
          {END_CARDS.live.badge}
        </div>
        <div
          style={{
            padding: "13px 30px",
            borderRadius: 999,
            background: "linear-gradient(135deg, #10b981, #059669)",
            color: "#ffffff",
            fontSize: 24,
            fontWeight: 900,
            boxShadow: "0 10px 30px rgba(16, 185, 129, 0.45)",
          }}
        >
          {END_CARDS.live.cta}
        </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
