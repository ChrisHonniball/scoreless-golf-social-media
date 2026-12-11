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

export type ScorelessMacroPromoProps = {
  plateFile: string;
  plateDurationSec: number;
  plateWidth: number;
  plateHeight: number;
  events: (PromoEvent & { xNorm?: number; yNorm?: number })[];
  variant?: SimPromoVariant;
};

/**
 * Animated hand-drawn-style SVG curved arrow + pulse ring pointing directly
 * at a tapped UI element in screen space (1080x1920).
 */
function VectorCallout({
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
    config: { damping: 14, stiffness: 180 },
  });
  const exit = interpolate(
    local,
    [durationFrames - 8, durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Place label above/beside target inside safe horizontal bounds
  const labelX = Math.max(90, Math.min(720, fromLeft ? targetX - 240 : targetX + 60));
  const labelY = Math.max(430, targetY - 125);
  const startX = labelX + (fromLeft ? 130 : 40);
  const startY = labelY + 52;
  const ctrlX = (startX + targetX) * 0.5 + (fromLeft ? -30 : 30);
  const ctrlY = Math.min(startY, targetY) - 24;

  const dashLen = 320;
  const ringScale = 0.6 + draw * 0.5;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: exit, zIndex: 25 }}>
      {/* Pulse ring on target */}
      <div
        style={{
          position: "absolute",
          left: targetX - 38,
          top: targetY - 38,
          width: 76,
          height: 76,
          borderRadius: 999,
          border: `3px solid ${accent}`,
          boxShadow: `0 0 26px ${accent}`,
          transform: `scale(${ringScale})`,
          opacity: draw * 0.85,
        }}
      />

      {/* Curved SVG vector arrow */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{ position: "absolute", inset: 0 }}
      >
        <defs>
          <marker
            id={`arrow-${startFrame}`}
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
          d={`M ${startX} ${startY} Q ${ctrlX} ${ctrlY} ${targetX - (fromLeft ? 28 : -28)} ${targetY - 22}`}
          fill="none"
          stroke={accent}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={dashLen}
          strokeDashoffset={dashLen * (1 - draw)}
          markerEnd={draw > 0.7 ? `url(#arrow-${startFrame})` : undefined}
          style={{ filter: `drop-shadow(0 0 10px ${accent})` }}
        />
      </svg>

      {/* Clean floating label (not a heavy box) */}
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
          textShadow: `0 4px 18px rgba(0,0,0,0.9), 0 0 20px ${accent}66`,
          letterSpacing: "-0.02em",
        }}
      >
        {label}
      </div>
    </AbsoluteFill>
  );
}

/**
 * Combined Alternate Style (1 + 2 + 3):
 * - Macro UI Close-Up: Full-bleed 9:16 UI (no bezel) that pans/zooms smoothly
 *   into each active card (`X-Golf 5.2 mi`, Wins, Hole Feel).
 * - Vector Arrows & Highlights: Animated SVG curved arrows + pulse rings.
 * - Live Win-Meter HUD: Sleek top safe-zone momentum bar that fills on each win tap.
 */
export const ScorelessMacroPromo: React.FC<ScorelessMacroPromoProps> = ({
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
  const outroStart = Math.max(30, plateFrames - 12);
  const outroProgress = spring({
    fps,
    frame: Math.max(0, frame - outroStart),
    config: { damping: 14, stiffness: 130 },
  });

  const tapEvents = events.filter((e) => e.type === "tap");
  const scrollEvents = events.filter((e) => e.type === "scroll");
  const winTaps = tapEvents.filter(
    (e) =>
      e.label?.includes("Solid Contact") ||
      e.label?.includes("Hit My Target") ||
      e.label?.includes("Fairway Hit") ||
      e.label?.includes("No 3-Putt"),
  );

  // Count wins logged so far with smooth spring interpolation
  let winsLogged = 0;
  for (const w of winTaps) {
    if (frame >= Math.round(w.sec * fps)) winsLogged++;
  }
  const winMeterTarget = winsLogged / Math.max(1, winTaps.length);
  const winPulse = winTaps.some((w) => {
    const dt = frame - Math.round(w.sec * fps);
    return dt >= 0 && dt < 16;
  });

  // Determine macro camera focus (zoom & vertical pan) based on active beat
  const pickXGolf = tapEvents.find((e) => e.label === "Pick X-Golf");
  const startTap = tapEvents.find((e) => e.label === "Start Round");
  const hole2Tap = tapEvents.find((e) => e.label === "Hole 2");
  const feel5Tap = tapEvents.find((e) => e.label === "Hole Feel 5");
  const feel4Tap = tapEvents.find((e) => e.label === "Hole Feel 4");

  const startFrame = startTap ? Math.round(startTap.sec * fps) : 135;
  const hole2Frame = hole2Tap ? Math.round(hole2Tap.sec * fps) : 290;
  const pickFrame = pickXGolf ? Math.round(pickXGolf.sec * fps) : 83;
  const feel5Frame = feel5Tap ? Math.round(feel5Tap.sec * fps) : 280;

  // Smooth camera keyframes: [frame, scale, focusY (0..1 of plate)]
  const keyframes: [number, number, number][] = [
    [0, 1.0, 0.36],
    [Math.max(15, pickFrame - 15), 1.18, 0.36], // Zoom into X-Golf 5.2 mi
    [Math.max(30, startFrame - 18), 1.06, 0.72], // Pan down to Start Round
    [startFrame + 16, 1.05, 0.42], // Hole 1 overview
    [startFrame + 36, 1.24, 0.54], // Macro zoom into Wins cards
    [feel5Frame - 10, 1.22, 0.62], // Macro zoom into Hole Feel emojis
    [hole2Frame - 5, 1.06, 0.32], // Hole 2 transition
    [hole2Frame + 24, 1.24, 0.54], // Macro zoom into Hole 2 Wins
    [outroStart, 1.0, 0.48], // Pull back for closer
  ];

  let camScale = 1.0;
  let camFocusY = 0.45;
  for (let i = 0; i < keyframes.length - 1; i++) {
    const [f0, s0, y0] = keyframes[i];
    const [f1, s1, y1] = keyframes[i + 1];
    if (frame >= f0 && frame <= f1) {
      const t = interpolate(frame, [f0, f1], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      camScale = s0 + (s1 - s0) * eased;
      camFocusY = y0 + (y1 - y0) * eased;
      break;
    }
    if (frame > keyframes[keyframes.length - 1][0]) {
      camScale = keyframes[keyframes.length - 1][1];
      camFocusY = keyframes[keyframes.length - 1][2];
    }
  }

  // Full-bleed plate dimensions (1080 wide)
  const baseW = 1080;
  const baseH = Math.round((baseW * plateHeight) / plateWidth);
  const scaledH = baseH * camScale;
  // Center focusY around y = 1080 (middle-lower comfortable viewing zone below HUD)
  const rawTop = 1080 - camFocusY * scaledH;
  const clampedTop = Math.min(240, Math.max(1920 - scaledH, rawTop));

  const mapPlatePoint = (xNorm = 0.5, yNorm = 0.5) => ({
    x: 540 + (xNorm - 0.5) * baseW * camScale,
    y: clampedTop + yNorm * scaledH,
  });

  // Headline copy per beat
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
      {/* Sound design */}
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

      {/* Full-bleed Macro UI Plate */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: clampedTop,
          width: baseW * camScale,
          height: scaledH,
          transform: "translateX(-50%)",
          opacity: 1 - outroProgress * 0.78,
          filter: outroProgress > 0.05 ? `blur(${outroProgress * 12}px)` : undefined,
        }}
      >
        <OffthreadVideo
          src={staticFile(plateFile)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      {/* Top & bottom gradient scrims for crisp HUD legibility */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 460,
          background:
            "linear-gradient(180deg, rgba(6,13,17,0.95) 0%, rgba(6,13,17,0.78) 58%, transparent 100%)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 360,
          background:
            "linear-gradient(0deg, rgba(6,13,17,0.88) 0%, transparent 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Live Win-Meter HUD + Headline in Top Safe Zone */}
      {outroProgress < 0.7 && (
        <div
          style={{
            position: "absolute",
            top: 185,
            left: 60,
            right: 60,
            opacity: 1 - outroProgress,
            display: "flex",
            flexDirection: "column",
            gap: 14,
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
            zIndex: 30,
          }}
        >
          {/* Win-Meter Bar */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "12px 20px",
              borderRadius: 999,
              background: "rgba(11, 17, 23, 0.86)",
              border: `1.5px solid ${winPulse ? "#10b981" : "rgba(255,255,255,0.14)"}`,
              boxShadow: winPulse
                ? "0 0 28px rgba(16, 185, 129, 0.45)"
                : "0 10px 28px rgba(0,0,0,0.45)",
            }}
          >
            <span
              style={{
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: "0.06em",
                color: "#6ee7b7",
                minWidth: 112,
              }}
            >
              {winsLogged} {winsLogged === 1 ? "WIN" : "WINS"}
            </span>
            <div
              style={{
                flex: 1,
                height: 12,
                borderRadius: 999,
                background: "rgba(255,255,255,0.1)",
                overflow: "hidden",
              }}
            >
              <div
                style={{
                  width: `${Math.max(6, winMeterTarget * 100)}%`,
                  height: "100%",
                  borderRadius: 999,
                  background: "linear-gradient(90deg, #10b981, #ac2bfb)",
                  boxShadow: "0 0 18px rgba(16, 185, 129, 0.8)",
                }}
              />
            </div>
          </div>

          {/* Active Beat Headline */}
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: 54,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                color: "#ffffff",
                textShadow: "0 8px 26px rgba(0,0,0,0.75)",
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
                }}
              >
                {activeBeat.sub}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Animated SVG Vector Arrows pointing directly to key taps */}
      {pickXGolf && (
        <VectorCallout
          frame={frame}
          fps={fps}
          startFrame={Math.max(12, pickFrame - 24)}
          durationFrames={50}
          targetX={mapPlatePoint(pickXGolf.xNorm, pickXGolf.yNorm).x}
          targetY={mapPlatePoint(pickXGolf.xNorm, pickXGolf.yNorm).y}
          label="X-Golf · 5.2 mi"
          accent="#ac2bfb"
          fromLeft
        />
      )}

      {winTaps.map((ev, idx) => {
        const pt = mapPlatePoint(ev.xNorm, ev.yNorm);
        return (
          <VectorCallout
            key={`vec-win-${idx}`}
            frame={frame}
            fps={fps}
            startFrame={Math.round(ev.sec * fps) - 4}
            durationFrames={46}
            targetX={pt.x}
            targetY={pt.y}
            label={`+${idx + 1} Win`}
            accent="#10b981"
            fromLeft={idx % 2 === 0}
          />
        );
      })}

      {feel4Tap && (
        <VectorCallout
          frame={frame}
          fps={fps}
          startFrame={Math.round(feel4Tap.sec * fps) - 8}
          durationFrames={52}
          targetX={mapPlatePoint(feel4Tap.xNorm, feel4Tap.yNorm).x}
          targetY={mapPlatePoint(feel4Tap.xNorm, feel4Tap.yNorm).y}
          label="Locked in"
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
