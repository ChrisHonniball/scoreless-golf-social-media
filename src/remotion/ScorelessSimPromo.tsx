import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

import type { PromoEvent } from "./ScorelessPromo";

export type SimPromoVariant = "works-in-sim" | "off-season";

export type ScorelessSimPromoProps = {
  plateFile: string;
  plateDurationSec: number;
  plateWidth: number;
  plateHeight: number;
  events: PromoEvent[];
  variant?: SimPromoVariant;
};

const OUTRO_FRAMES = 75;

function TopHeadlineBeat({
  frame,
  fps,
  startFrame,
  durationFrames,
  eyebrow,
  line1,
  line2,
  accent = "#10b981",
}: {
  frame: number;
  fps: number;
  startFrame: number;
  durationFrames: number;
  eyebrow?: string;
  line1: string;
  line2?: string;
  accent?: string;
}) {
  const local = frame - startFrame;
  if (local < 0 || local > durationFrames) return null;

  const enter = spring({
    fps,
    frame: local,
    config: { damping: 14, stiffness: 190 },
  });
  const exit = interpolate(
    local,
    [durationFrames - 10, durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 195,
        left: 64,
        right: 64,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        opacity: enter * exit,
        transform: `translateY(${(1 - enter) * 26}px)`,
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        zIndex: 25,
      }}
    >
      {eyebrow && (
        <div
          style={{
            marginBottom: 10,
            padding: "6px 18px",
            borderRadius: 999,
            background: `${accent}24`,
            border: `1.5px solid ${accent}`,
            color: accent === "#10b981" ? "#6ee7b7" : "#e9b3ff",
            fontSize: 22,
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {eyebrow}
        </div>
      )}
      <div
        style={{
          fontSize: 64,
          fontWeight: 900,
          letterSpacing: "-0.03em",
          lineHeight: 1.04,
          color: "#ffffff",
          textShadow: "0 10px 30px rgba(0,0,0,0.65)",
        }}
      >
        {line1}
      </div>
      {line2 && (
        <div
          style={{
            marginTop: 6,
            fontSize: 40,
            fontWeight: 800,
            letterSpacing: "-0.02em",
            lineHeight: 1.15,
            color: "#6ee7b7",
          }}
        >
          {line2}
        </div>
      )}
    </div>
  );
}

/**
 * B1 Layout: Top-third kinetic headline + bottom-anchored phone frame visible
 * from frame 1 (no separate intro title screen). Supports both "works-in-sim"
 * and "off-season" messaging variants from the same UI plate.
 */
export const ScorelessSimPromo: React.FC<ScorelessSimPromoProps> = ({
  plateFile,
  plateDurationSec,
  plateWidth,
  plateHeight,
  events,
  variant = "works-in-sim",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const plateFrames = Math.ceil(plateDurationSec * fps);
  const outroStart = Math.max(30, plateFrames - 15);
  const outroProgress = spring({
    fps,
    frame: Math.max(0, frame - outroStart),
    config: { damping: 14, stiffness: 130 },
  });

  const phoneEnter = spring({
    fps,
    frame,
    config: { damping: 15, stiffness: 150 },
  });

  let tapGlow = 0;
  let tapBounce = 0;
  for (const ev of events) {
    if (ev.type !== "tap") continue;
    const evFrame = Math.round(ev.sec * fps);
    const dt = frame - evFrame;
    if (dt >= 0 && dt < 18) {
      const p = Math.sin((dt / 18) * Math.PI);
      tapGlow = Math.max(tapGlow, p);
      tapBounce = Math.max(tapBounce, Math.exp(-dt * 0.25) * Math.sin(dt * 0.8));
    }
  }

  const screenAspect = plateWidth / plateHeight;
  const screenW = 548;
  const screenH = Math.round(screenW / screenAspect);
  const statusBarH = 38;

  // Phone anchored in the lower-middle safe zone (above bottom 380px social UI)
  const phoneScale = 1 - outroProgress * 0.16 + tapBounce * 0.01;
  const phoneTop = interpolate(phoneEnter, [0, 1], [470, 425]) - outroProgress * 195;

  const tapEvents = events.filter((e) => e.type === "tap");
  const scrollEvents = events.filter((e) => e.type === "scroll");
  const startTap = tapEvents.find((e) => e.label === "Start Round");
  const hole2Tap = tapEvents.find((e) => e.label === "Hole 2");
  const startFrame = startTap ? Math.round(startTap.sec * fps) : 135;
  const hole2Frame = hole2Tap ? Math.round(hole2Tap.sec * fps) : 290;

  const copy =
    variant === "off-season"
      ? {
          b1Eyebrow: "Off-Season",
          b1Line1: "Winter doesn't stop your game.",
          b1Line2: "Works in the sim too",
          b2Eyebrow: "X-Golf Ready",
          b2Line1: "Stack wins all off-season.",
          b2Line2: "Every pure strike counts",
          b3Eyebrow: "Capture Momentum",
          b3Line1: "Carry your best swings into spring.",
        }
      : {
          b1Eyebrow: "Simulator Mode",
          b1Line1: "Works in the sim too.",
          b1Line2: "Pick X-Golf in seconds",
          b2Eyebrow: "Small Wins",
          b2Line1: "Log every good shot.",
          b2Line2: "Indoors or on the course",
          b3Eyebrow: "Hole 2",
          b3Line1: "Capture your shining moments.",
        };

  return (
    <AbsoluteFill style={{ backgroundColor: "#060d11", overflow: "hidden" }}>
      {/* Living dark emerald & purple backdrop */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 75% 18%, rgba(172, 43, 251, 0.22), transparent 52%), radial-gradient(circle at 22% 72%, rgba(16, 185, 129, 0.24), transparent 54%)",
          transform: `scale(${1 + Math.sin(frame * 0.02) * 0.04})`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.028) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.028) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          backgroundPosition: `0px ${frame * 0.55}px`,
        }}
      />

      {/* Sound design synced to plate */}
      <Sequence from={0}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} />
      </Sequence>
      {scrollEvents.map((ev, idx) => (
        <Sequence key={`scroll-sfx-${idx}`} from={Math.round(ev.sec * fps)}>
          <Audio src={staticFile("sfx/whoosh.wav")} volume={0.35} />
        </Sequence>
      ))}
      {tapEvents.map((ev, idx) => {
        const isWin =
          ev.label?.includes("Solid Contact") ||
          ev.label?.includes("Fairway Hit") ||
          ev.label?.includes("Target") ||
          ev.label?.includes("3-Putt");
        return (
          <Sequence key={`tap-sfx-${idx}`} from={Math.round(ev.sec * fps)}>
            <Audio src={staticFile(isWin ? "sfx/win.wav" : "sfx/tap.wav")} volume={isWin ? 0.65 : 0.7} />
          </Sequence>
        );
      })}

      {/* Top-third kinetic headlines */}
      <TopHeadlineBeat
        frame={frame}
        fps={fps}
        startFrame={4}
        durationFrames={Math.max(85, startFrame - 2)}
        eyebrow={copy.b1Eyebrow}
        line1={copy.b1Line1}
        line2={copy.b1Line2}
        accent="#ac2bfb"
      />
      <TopHeadlineBeat
        frame={frame}
        fps={fps}
        startFrame={startFrame + 8}
        durationFrames={Math.max(90, hole2Frame - startFrame - 10)}
        eyebrow={copy.b2Eyebrow}
        line1={copy.b2Line1}
        line2={copy.b2Line2}
        accent="#10b981"
      />
      <TopHeadlineBeat
        frame={frame}
        fps={fps}
        startFrame={hole2Frame + 4}
        durationFrames={Math.max(85, outroStart - hole2Frame - 8)}
        eyebrow={copy.b3Eyebrow}
        line1={copy.b3Line1}
        accent="#ac2bfb"
      />

      {/* Bottom-anchored Phone Frame visible from frame 1 */}
      <div
        style={{
          position: "absolute",
          top: phoneTop,
          left: "50%",
          transform: `translateX(-50%) scale(${phoneScale})`,
          transformOrigin: "top center",
          opacity: phoneEnter,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: -36,
            borderRadius: 72,
            background:
              "radial-gradient(circle, rgba(16,185,129,0.42), rgba(172,43,251,0.24), transparent 72%)",
            filter: "blur(52px)",
            opacity: 0.5 + tapGlow * 0.4,
          }}
        />
        <div
          style={{
            position: "relative",
            boxSizing: "border-box",
            width: screenW + 22,
            height: screenH + statusBarH + 22,
            padding: 11,
            borderRadius: 50,
            background: "linear-gradient(155deg, #323e4a 0%, #10161d 48%, #222c36 100%)",
            border: "1.5px solid rgba(255, 255, 255, 0.22)",
            boxShadow:
              "0 40px 100px rgba(0,0,0,0.78), inset 0 0 0 1px rgba(255,255,255,0.08)",
          }}
        >
          <div
            style={{
              width: screenW,
              height: screenH + statusBarH,
              borderRadius: 40,
              overflow: "hidden",
              background: "#0b1117",
              transform: "translateZ(0)",
              WebkitMaskImage: "-webkit-radial-gradient(white, black)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                height: statusBarH,
                flexShrink: 0,
                background: "#0b1117",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0 24px",
                position: "relative",
                fontFamily:
                  'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif',
                fontSize: 14,
                fontWeight: 700,
                color: "rgba(255,255,255,0.9)",
              }}
            >
              <span>9:41</span>
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: 8,
                  transform: "translateX(-50%)",
                  width: 98,
                  height: 22,
                  borderRadius: 999,
                  background: "#000000",
                }}
              />
              <span style={{ fontSize: 12, letterSpacing: "0.04em" }}>5G 100%</span>
            </div>
            <div style={{ width: screenW, height: screenH, overflow: "hidden" }}>
              <OffthreadVideo
                src={staticFile(plateFile)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Unboxed Logo + Wordmark Closer */}
      {outroProgress > 0.01 && (
        <div
          style={{
            position: "absolute",
            bottom: 405,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 24,
            opacity: outroProgress,
            transform: `translateY(${(1 - outroProgress) * 44}px)`,
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.75))",
            }}
          >
            <Img
              src={staticFile("brand/scorelessgolf-logo.svg")}
              style={{ width: 68, height: 68 }}
            />
            <Img
              src={staticFile("brand/scorelessgolf-wordmark-dark.svg")}
              style={{ height: 48, width: "auto" }}
            />
          </div>
          <div
            style={{
              padding: "16px 40px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #10b981, #059669)",
              color: "#04120c",
              fontSize: 30,
              fontWeight: 900,
              boxShadow: "0 12px 36px rgba(16, 185, 129, 0.5)",
            }}
          >
            Join the Beta
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
