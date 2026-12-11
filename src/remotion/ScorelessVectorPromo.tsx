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
import type { SimPromoVariant } from "./ScorelessSimPromo";

export type ScorelessVectorPromoProps = {
  plateFile: string;
  plateDurationSec: number;
  events: (PromoEvent & { xNorm?: number; yNorm?: number })[];
  variant?: SimPromoVariant;
};

function VectorArrow({
  frame,
  fps,
  startFrame,
  durationFrames,
  targetX,
  targetY,
  label,
  accent = "#10b981",
  fromLeft = true,
}: {
  frame: number;
  fps: number;
  startFrame: number;
  durationFrames: number;
  targetX: number;
  targetY: number;
  label: string;
  accent?: string;
  fromLeft?: boolean;
}) {
  const local = frame - startFrame;
  if (local < 0 || local > durationFrames) return null;

  const draw = spring({
    fps,
    frame: local,
    config: { damping: 14, stiffness: 185 },
  });
  const exit = interpolate(
    local,
    [durationFrames - 8, durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const labelX = Math.max(80, Math.min(700, fromLeft ? targetX - 240 : targetX + 70));
  const labelY = Math.max(410, targetY - 130);
  const startX = labelX + (fromLeft ? 130 : 40);
  const startY = labelY + 50;
  const ctrlX = (startX + targetX) * 0.5 + (fromLeft ? -28 : 28);
  const ctrlY = Math.min(startY, targetY) - 22;
  const dashLen = 320;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: exit, zIndex: 25 }}>
      <div
        style={{
          position: "absolute",
          left: targetX - 36,
          top: targetY - 36,
          width: 72,
          height: 72,
          borderRadius: 999,
          border: `3px solid ${accent}`,
          boxShadow: `0 0 24px ${accent}`,
          transform: `scale(${0.65 + draw * 0.45})`,
          opacity: draw * 0.85,
        }}
      />
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <marker
            id={`vec-arrow-${startFrame}`}
            markerWidth="10"
            markerHeight="10"
            refX="7"
            refY="5"
            orient="auto"
          >
            <path d="M0,1 L9,5 L0,9 Z" fill={accent} />
          </marker>
        </defs>
        <path
          d={`M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${targetX - (fromLeft ? 26 : -26)} ${targetY - 20}`}
          fill="none"
          stroke={accent}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={dashLen}
          strokeDashoffset={dashLen * (1 - draw)}
          markerEnd={draw > 0.7 ? `url(#vec-arrow-${startFrame})` : undefined}
          style={{ filter: `drop-shadow(0 0 10px ${accent})` }}
        />
      </svg>
      <div
        style={{
          position: "absolute",
          left: labelX,
          top: labelY,
          transform: `translateY(${(1 - draw) * 14}px) scale(${0.9 + draw * 0.1})`,
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
          fontSize: 34,
          fontWeight: 900,
          color: "#ffffff",
          textShadow: `0 4px 18px rgba(0,0,0,0.92), 0 0 20px ${accent}66`,
          letterSpacing: "-0.02em",
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
}

/**
 * Style 2: Full-bleed phone-9x16 UI (no bezel, no macro zoom) with animated
 * curved SVG vector arrows + pulse rings pointing directly at tapped items.
 */
export const ScorelessVectorPromo: React.FC<ScorelessVectorPromoProps> = ({
  plateFile,
  plateDurationSec,
  events,
  variant = "works-in-sim",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const plateFrames = Math.ceil(plateDurationSec * fps);
  const outroStart = Math.max(30, plateFrames - 14);
  const outroProgress = spring({
    fps,
    frame: Math.max(0, frame - outroStart),
    config: { damping: 14, stiffness: 130 },
  });

  const tapEvents = events.filter((e) => e.type === "tap");
  const scrollEvents = events.filter((e) => e.type === "scroll");
  const pickXGolf = tapEvents.find((e) => e.label === "Pick X-Golf");
  const startTap = tapEvents.find((e) => e.label === "Start Round");
  const hole2Tap = tapEvents.find((e) => e.label === "Hole 2");
  const feel4Tap = tapEvents.find((e) => e.label === "Hole Feel 4");
  const winTaps = tapEvents.filter(
    (e) =>
      e.label?.includes("Solid Contact") ||
      e.label?.includes("Hit My Target") ||
      e.label?.includes("Fairway Hit") ||
      e.label?.includes("No 3-Putt"),
  );

  const startFrame = startTap ? Math.round(startTap.sec * fps) : 135;
  const hole2Frame = hole2Tap ? Math.round(hole2Tap.sec * fps) : 290;
  const pickFrame = pickXGolf ? Math.round(pickXGolf.sec * fps) : 83;

  const copy =
    variant === "off-season"
      ? [
          {
            start: 0,
            end: startFrame,
            title: "Winter doesn't stop your game.",
            sub: "Perfect for the sim.",
          },
          {
            start: startFrame,
            end: hole2Frame,
            title: "Stack wins all off-season.",
            sub: "Every pure strike counts",
          },
          {
            start: hole2Frame,
            end: outroStart,
            title: "Carry your best swings into your next season.",
            sub: undefined,
          },
        ]
      : [
          {
            start: 0,
            end: startFrame,
            title: "Perfect for the sim",
            sub: "at home or at a venue.",
          },
          {
            start: startFrame,
            end: hole2Frame,
            title: "Log every good shot.",
            sub: "Indoors or on the course",
          },
          {
            start: hole2Frame,
            end: outroStart,
            title: "Capture your shining moments",
            sub: "no matter where you play.",
          },
        ];

  const activeBeat =
    copy.find((b) => frame >= b.start && frame < b.end) ?? copy[copy.length - 1];

  return (
    <AbsoluteFill style={{ backgroundColor: "#060d11", overflow: "hidden" }}>
      <Sequence from={0}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.4} />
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

      {/* Full-bleed 9:16 plate */}
      <AbsoluteFill
        style={{
          opacity: 1 - outroProgress * 0.78,
          filter: outroProgress > 0.05 ? `blur(${outroProgress * 12}px)` : undefined,
        }}
      >
        <OffthreadVideo
          src={staticFile(plateFile)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>

      {/* Top gradient scrim for headline legibility */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 410,
          background:
            "linear-gradient(180deg, rgba(6,13,17,0.92) 0%, rgba(6,13,17,0.72) 60%, transparent 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Top Safe-Zone Headline */}
      {outroProgress < 0.7 && (
        <div
          style={{
            position: "absolute",
            top: 190,
            left: 64,
            right: 64,
            textAlign: "center",
            opacity: 1 - outroProgress,
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
            zIndex: 30,
          }}
        >
          <div
            style={{
              fontSize: 54,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              lineHeight: 1.06,
              color: "#ffffff",
              textShadow: "0 8px 26px rgba(0,0,0,0.8)",
            }}
          >
            {activeBeat.title}
          </div>
          {activeBeat.sub && (
            <div
              style={{
                marginTop: 6,
                fontSize: 34,
                fontWeight: 800,
                color: "#6ee7b7",
                textShadow: "0 4px 16px rgba(0,0,0,0.8)",
              }}
            >
              {activeBeat.sub}
            </div>
          )}
        </div>
      )}

      {/* Vector Arrows synced to native 1080x1920 coordinates */}
      {pickXGolf && (
        <VectorArrow
          frame={frame}
          fps={fps}
          startFrame={Math.max(10, pickFrame - 24)}
          durationFrames={50}
          targetX={(pickXGolf.xNorm ?? 0.5) * 1080}
          targetY={(pickXGolf.yNorm ?? 0.37) * 1920}
          label="X-Golf · 5.2 mi"
          accent="#ac2bfb"
          fromLeft
        />
      )}

      {winTaps.map((ev, idx) => (
        <VectorArrow
          key={`vec-win-${idx}`}
          frame={frame}
          fps={fps}
          startFrame={Math.round(ev.sec * fps) - 4}
          durationFrames={50}
          targetX={(ev.xNorm ?? 0.5) * 1080}
          targetY={(ev.yNorm ?? 0.5) * 1920}
          label={`+${idx + 1} Win`}
          accent="#10b981"
          fromLeft={idx % 2 === 0}
        />
      ))}

      {feel4Tap && (
        <VectorArrow
          frame={frame}
          fps={fps}
          startFrame={Math.round(feel4Tap.sec * fps) - 8}
          durationFrames={52}
          targetX={(feel4Tap.xNorm ?? 0.7) * 1080}
          targetY={(feel4Tap.yNorm ?? 0.56) * 1920}
          label="Shining moment"
          accent="#ac2bfb"
          fromLeft
        />
      )}

      {/* Unboxed Logo + Wordmark Closer */}
      {outroProgress > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingBottom: 160,
            opacity: outroProgress,
            transform: `scale(${0.9 + outroProgress * 0.1})`,
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
            zIndex: 40,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 28,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
                filter: "drop-shadow(0 16px 40px rgba(0,0,0,0.85))",
              }}
            >
              <Img
                src={staticFile("brand/scorelessgolf-logo.svg")}
                style={{ width: 82, height: 82 }}
              />
              <Img
                src={staticFile("brand/scorelessgolf-wordmark-dark.svg")}
                style={{ height: 58, width: "auto" }}
              />
            </div>
            <div
              style={{
                padding: "18px 44px",
                borderRadius: 999,
                background: "linear-gradient(135deg, #10b981, #059669)",
                color: "#04120c",
                fontSize: 32,
                fontWeight: 900,
                boxShadow: "0 14px 40px rgba(16, 185, 129, 0.5)",
              }}
            >
              Join the Beta
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
