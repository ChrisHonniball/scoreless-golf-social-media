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

export type ScorelessWinMeterPromoProps = {
  plateFile: string;
  plateDurationSec: number;
  plateWidth: number;
  plateHeight: number;
  events: PromoEvent[];
  variant?: SimPromoVariant;
};

/**
 * Style 3: Framed phone-iphone layout with a live Win-Meter momentum bar
 * along the top safe zone that fills and pulses emerald on every win tap.
 */
export const ScorelessWinMeterPromo: React.FC<ScorelessWinMeterPromoProps> = ({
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

  const tapEvents = events.filter((e) => e.type === "tap");
  const scrollEvents = events.filter((e) => e.type === "scroll");
  const winTaps = tapEvents.filter(
    (e) =>
      e.label?.includes("Solid Contact") ||
      e.label?.includes("Hit My Target") ||
      e.label?.includes("Fairway Hit") ||
      e.label?.includes("No 3-Putt"),
  );

  let winsLogged = 0;
  for (const w of winTaps) {
    if (frame >= Math.round(w.sec * fps)) winsLogged++;
  }
  const winMeterTarget = winsLogged / Math.max(1, winTaps.length);
  const winPulse = winTaps.some((w) => {
    const dt = frame - Math.round(w.sec * fps);
    return dt >= 0 && dt < 16;
  });

  let tapGlow = 0;
  let tapBounce = 0;
  for (const ev of tapEvents) {
    const evFrame = Math.round(ev.sec * fps);
    const dt = frame - evFrame;
    if (dt >= 0 && dt < 18) {
      const p = Math.sin((dt / 18) * Math.PI);
      tapGlow = Math.max(tapGlow, p);
      tapBounce = Math.max(tapBounce, Math.exp(-dt * 0.25) * Math.sin(dt * 0.8));
    }
  }

  const startTap = tapEvents.find((e) => e.label === "Start Round");
  const hole2Tap = tapEvents.find((e) => e.label === "Hole 2");
  const startFrame = startTap ? Math.round(startTap.sec * fps) : 135;
  const hole2Frame = hole2Tap ? Math.round(hole2Tap.sec * fps) : 290;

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

  const screenAspect = plateWidth / plateHeight;
  const screenW = 540;
  const screenH = Math.round(screenW / screenAspect);
  const phoneScale = 1 - outroProgress * 0.16 + tapBounce * 0.01;
  const phoneTop = interpolate(phoneEnter, [0, 1], [485, 455]) - outroProgress * 200;

  return (
    <AbsoluteFill style={{ backgroundColor: "#060d11", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 22% 20%, rgba(16, 185, 129, 0.25), transparent 54%), radial-gradient(circle at 80% 78%, rgba(172, 43, 251, 0.22), transparent 54%)",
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

      {/* Top Safe-Zone Live Win-Meter HUD + Headline */}
      {outroProgress < 0.7 && (
        <div
          style={{
            position: "absolute",
            top: 190,
            left: 64,
            right: 64,
            opacity: 1 - outroProgress,
            display: "flex",
            flexDirection: "column",
            gap: 16,
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
            zIndex: 30,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "13px 22px",
              borderRadius: 999,
              background: "rgba(11, 17, 23, 0.9)",
              border: `2px solid ${winPulse ? "#10b981" : "rgba(255,255,255,0.16)"}`,
              boxShadow: winPulse
                ? "0 0 32px rgba(16, 185, 129, 0.55)"
                : "0 12px 30px rgba(0,0,0,0.45)",
            }}
          >
            <span
              style={{
                fontSize: 24,
                fontWeight: 900,
                letterSpacing: "0.06em",
                color: "#6ee7b7",
                minWidth: 120,
              }}
            >
              {winsLogged} {winsLogged === 1 ? "WIN" : "WINS"}
            </span>
            <div
              style={{
                flex: 1,
                height: 14,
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

          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: 56,
                fontWeight: 900,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                color: "#ffffff",
                textShadow: "0 10px 30px rgba(0,0,0,0.65)",
              }}
            >
              {activeBeat.title}
            </div>
            {activeBeat.sub && (
              <div
                style={{
                  marginTop: 6,
                  fontSize: 36,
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

      {/* Hardware Phone Frame (no top status bar) */}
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
            width: screenW + 24,
            height: screenH + 24,
            padding: 12,
            borderRadius: 56,
            background: "linear-gradient(155deg, #323e4a 0%, #10161d 48%, #222c36 100%)",
            border: "1.5px solid rgba(255, 255, 255, 0.22)",
            boxShadow:
              "0 44px 110px rgba(0,0,0,0.78), inset 0 0 0 1px rgba(255,255,255,0.08)",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -4,
              top: 200,
              width: 4,
              height: 76,
              borderRadius: "0 4px 4px 0",
              background: "#384552",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -4,
              top: 165,
              width: 4,
              height: 46,
              borderRadius: "4px 0 0 4px",
              background: "#384552",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: -4,
              top: 225,
              width: 4,
              height: 46,
              borderRadius: "4px 0 0 4px",
              background: "#384552",
            }}
          />
          <div
            style={{
              width: screenW,
              height: screenH,
              borderRadius: 44,
              overflow: "hidden",
              background: "#0b1117",
              transform: "translateZ(0)",
              WebkitMaskImage: "-webkit-radial-gradient(white, black)",
            }}
          >
            <OffthreadVideo
              src={staticFile(plateFile)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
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
