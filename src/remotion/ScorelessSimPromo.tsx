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

import { END_CARDS, SIM_COPY_PRESETS, type EndCard } from "./copy-presets";
import type { PromoEvent } from "./ScorelessPromo";

export type SimPromoVariant = "works-in-sim" | "off-season";

export type ScorelessSimPromoProps = {
  plateFile: string;
  plateDurationSec: number;
  plateWidth: number;
  plateHeight: number;
  events: PromoEvent[];
  variant?: SimPromoVariant;
  copyPreset?: string;
  endCard?: EndCard;
  isFeed?: boolean;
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
  isFeed = false,
}: {
  frame: number;
  fps: number;
  startFrame: number;
  durationFrames: number;
  eyebrow?: string;
  line1: string;
  line2?: string;
  accent?: string;
  isFeed?: boolean;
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
        top: isFeed ? 44 : 182,
        left: 56,
        right: 56,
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
            marginBottom: 8,
            padding: "5px 16px",
            borderRadius: 999,
            background: `${accent}24`,
            border: `1.5px solid ${accent}`,
            color: accent === "#10b981" ? "#6ee7b7" : "#e9b3ff",
            fontSize: isFeed ? 17 : 20,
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
          fontSize: isFeed ? 42 : 52,
          fontWeight: 900,
          letterSpacing: "-0.03em",
          lineHeight: 1.05,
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
            fontSize: isFeed ? 28 : 34,
            fontWeight: 800,
            letterSpacing: "-0.02em",
            lineHeight: 1.14,
            color: "#6ee7b7",
          }}
        >
          {line2}
        </div>
      )}
    </div>
  );
}

function WinPopBadge({
  frame,
  fps,
  startFrame,
  durationFrames,
  title,
  top,
}: {
  frame: number;
  fps: number;
  startFrame: number;
  durationFrames: number;
  title: string;
  top: number;
}) {
  const local = frame - startFrame;
  if (local < 0 || local > durationFrames) return null;

  const enter = spring({
    fps,
    frame: local,
    config: { damping: 12, stiffness: 210 },
  });
  const exit = interpolate(
    local,
    [durationFrames - 9, durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 58,
        transform: `translateX(${(1 - enter) * -50}px) scale(${0.86 + enter * 0.14})`,
        opacity: enter * exit,
        padding: "14px 26px",
        borderRadius: 20,
        background: "rgba(8, 14, 20, 0.92)",
        border: "2px solid #10b981",
        boxShadow: "0 18px 46px rgba(0,0,0,0.72), 0 0 32px rgba(16,185,129,0.35)",
        color: "#ffffff",
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        fontSize: 34,
        fontWeight: 900,
        letterSpacing: "-0.02em",
        whiteSpace: "nowrap",
        zIndex: 30,
      }}
    >
      {title}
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
  copyPreset,
  endCard = "live",
  isFeed = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const playbackRate = plateDurationSec > 18.0 ? plateDurationSec / 18.0 : 1;
  const plateFrames = Math.ceil((plateDurationSec / playbackRate) * fps);
  const outroStart = Math.min(525, Math.max(30, plateFrames - 15));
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
    const evFrame = Math.round((ev.sec / playbackRate) * fps);
    const dt = frame - evFrame;
    if (dt >= 0 && dt < 18) {
      const p = Math.sin((dt / 18) * Math.PI);
      tapGlow = Math.max(tapGlow, p);
      tapBounce = Math.max(tapBounce, Math.exp(-dt * 0.25) * Math.sin(dt * 0.8));
    }
  }

  const screenAspect = plateWidth / plateHeight;
  const screenW = isFeed ? 415 : 532;
  const screenH = Math.round(screenW / screenAspect);

  // Phone anchored in the lower-middle safe zone (clear of top headlines and bottom social UI)
  const phoneSlide = interpolate(outroProgress, [0.22, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const phoneScale = 1 - phoneSlide * (isFeed ? 0.18 : 0.16) + tapBounce * 0.01;
  const phoneTop =
    interpolate(phoneEnter, [0, 1], [isFeed ? 285 : 490, isFeed ? 255 : 465]) -
    phoneSlide * (isFeed ? 120 : 205);

  const tapEvents = events.filter((e) => e.type === "tap");
  const scrollEvents = events.filter((e) => e.type === "scroll");
  const startTap = tapEvents.find((e) => e.label === "Start Round");
  const hole2Tap = tapEvents.find((e) => e.label === "Hole 2");
  const startFrame = startTap ? Math.round((startTap.sec / playbackRate) * fps) : Math.round(outroStart * 0.34);
  const hole2Frame = hole2Tap ? Math.round((hole2Tap.sec / playbackRate) * fps) : Math.round(outroStart * 0.68);

  const copy =
    (copyPreset ? SIM_COPY_PRESETS[copyPreset] : undefined) ??
    (variant === "off-season"
      ? {
          b1Eyebrow: "Off-Season",
          b1Line1: "Winter doesn't stop your game.",
          b1Line2: "Perfect for the sim.",
          b2Eyebrow: undefined,
          b2Line1: "Stack wins all off-season.",
          b2Line2: "Every pure strike counts",
          b3Eyebrow: "Capture Momentum",
          b3Line1: "Carry your best swings into your next season.",
          b3Line2: undefined,
        }
      : {
          b1Eyebrow: "Simulator Mode",
          b1Line1: "Perfect for the sim",
          b1Line2: "at home or at a venue.",
          b2Eyebrow: "Small Wins",
          b2Line1: "Log every good shot.",
          b2Line2: "Indoors or on the course",
          b3Eyebrow: undefined,
          b3Line1: "Capture your shining moments",
          b3Line2: "no matter where you play.",
        });

  const winTaps = tapEvents.filter(
    (e) =>
      e.label?.includes("Solid Contact") ||
      e.label?.includes("Hit My Target") ||
      e.label?.includes("Fairway Hit") ||
      e.label?.includes("No 3-Putt"),
  );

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

      {/* Background music (20s standard) */}
      <Audio
        src={staticFile("music/audiio-i-am-me.wav")}
        volume={(f) =>
          interpolate(f, [535, 552], [0.24, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />

      {/* Sound design synced to plate */}
      <Sequence from={0}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.45} />
      </Sequence>
      {scrollEvents.map((ev, idx) => (
        <Sequence key={`scroll-sfx-${idx}`} from={Math.round((ev.sec / playbackRate) * fps)}>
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
          <Sequence key={`tap-sfx-${idx}`} from={Math.round((ev.sec / playbackRate) * fps)}>
            <Audio src={staticFile(isWin ? "sfx/win.wav" : "sfx/tap.wav")} volume={isWin ? 0.78 : 0.92} />
          </Sequence>
        );
      })}

      {/* Top-third kinetic headlines */}
      <TopHeadlineBeat
        frame={frame}
        fps={fps}
        startFrame={4}
        durationFrames={Math.max(20, Math.min(startFrame - 2, outroStart - 8))}
        eyebrow={copy.b1Eyebrow}
        line1={copy.b1Line1}
        line2={copy.b1Line2}
        accent="#ac2bfb"
        isFeed={isFeed}
      />
      <TopHeadlineBeat
        frame={frame}
        fps={fps}
        startFrame={startFrame + 8}
        durationFrames={Math.max(20, Math.min(hole2Frame, outroStart) - (startFrame + 8) - 2)}
        eyebrow={copy.b2Eyebrow}
        line1={copy.b2Line1}
        line2={copy.b2Line2}
        accent="#10b981"
        isFeed={isFeed}
      />
      <TopHeadlineBeat
        frame={frame}
        fps={fps}
        startFrame={hole2Frame + 4}
        durationFrames={Math.max(20, outroStart - (hole2Frame + 4) - 4)}
        eyebrow={copy.b3Eyebrow}
        line1={copy.b3Line1}
        line2={copy.b3Line2}
        accent="#ac2bfb"
        isFeed={isFeed}
      />

      {/* Excitement callout pops synced to win taps */}
      {winTaps.map((ev, idx) => (
        <WinPopBadge
          key={`sim-win-pop-${idx}`}
          frame={frame}
          fps={fps}
          startFrame={Math.round((ev.sec / playbackRate) * fps) + 2}
          durationFrames={68}
          title={`+${idx + 1} Win Logged`}
          top={(isFeed ? 260 : 455) + (idx % 2 === 0 ? 0 : 95)}
        />
      ))}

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
          {/* Side hardware buttons */}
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
              playbackRate={playbackRate}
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
            bottom: isFeed ? 72 : 405,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isFeed ? 14 : 16,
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
              padding: "7px 22px",
              borderRadius: 999,
              background: "rgba(172, 43, 251, 0.18)",
              border: "1.5px solid #ac2bfb",
              color: "#e9b3ff",
              fontSize: isFeed ? 20 : 22,
              fontWeight: 800,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
            }}
          >
            {END_CARDS[endCard].badge}
          </div>
          <div
            style={{
              padding: "16px 40px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #10b981, #059669)",
              color: "#ffffff",
              fontSize: 30,
              fontWeight: 900,
              boxShadow: "0 12px 36px rgba(16, 185, 129, 0.5)",
            }}
          >
            {END_CARDS[endCard].cta}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
