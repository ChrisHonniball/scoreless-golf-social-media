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

import { PROMO_COPY_PRESETS } from "./copy-presets";
import type { PromoEvent } from "./ScorelessPromo";

export type ScorelessFeedPromoProps = {
  plateFile: string;
  plateDurationSec: number;
  plateWidth: number;
  plateHeight: number;
  events: PromoEvent[];
  copyPreset?: string;
};

const HOOK_FRAMES = 52;

function FeedHook({
  frame,
  fps,
  eyebrow,
  words = ["MORE", "THAN YOUR", "SCORE."],
}: {
  frame: number;
  fps: number;
  eyebrow?: string;
  words?: [string, string, string];
}) {
  const exit = interpolate(frame, [56, 70], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitY = interpolate(frame, [56, 70], [0, -50], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (exit <= 0.01) return null;

  const logoSpring = spring({
    fps,
    frame,
    config: { damping: 14, stiffness: 180 },
  });
  const underline = spring({
    fps,
    frame: Math.max(0, frame - 18),
    config: { damping: 14, stiffness: 220 },
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: "center",
        alignItems: "center",
        opacity: exit,
        transform: `translateY(${exitY}px)`,
        padding: "0 72px",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        }}
      >
        <Img
          src={staticFile("brand/scorelessgolf-logo.svg")}
          style={{
            width: 88,
            height: 88,
            marginBottom: eyebrow ? 12 : 18,
            opacity: logoSpring,
            transform: `scale(${0.7 + logoSpring * 0.3})`,
          }}
        />
        {eyebrow && (
          <div
            style={{
              marginBottom: 12,
              padding: "7px 22px",
              borderRadius: 999,
              background: "rgba(16, 185, 129, 0.16)",
              border: "1.5px solid #10b981",
              color: "#6ee7b7",
              fontSize: 22,
              fontWeight: 800,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              opacity: logoSpring,
              transform: `scale(${0.85 + logoSpring * 0.15})`,
              boxShadow: "0 0 26px rgba(16, 185, 129, 0.3)",
            }}
          >
            {eyebrow}
          </div>
        )}
        {words.map((w, idx) => {
          const s = spring({
            fps,
            frame: Math.max(0, frame - idx * 5),
            config: { damping: 13, stiffness: 200 },
          });
          const isLast = idx === 2;
          return (
            <div
              key={w}
              style={{
                position: "relative",
                fontSize: isLast ? 116 : 90,
                fontWeight: 900,
                letterSpacing: "-0.04em",
                lineHeight: 0.96,
                color: "#ffffff",
                transform: `translateY(${(1 - s) * 38}px) scale(${0.86 + s * 0.14})`,
                opacity: s,
              }}
            >
              {w}
              {isLast && (
                <div
                  style={{
                    position: "absolute",
                    left: "0%",
                    bottom: -10,
                    height: 10,
                    width: `${underline * 100}%`,
                    borderRadius: 99,
                    background: "linear-gradient(90deg, #10b981, #ac2bfb)",
                    boxShadow: "0 0 28px rgba(16, 185, 129, 0.8)",
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function FeedCallout({
  frame,
  fps,
  startFrame,
  durationFrames,
  kicker,
  title,
  accent = "#10b981",
  top,
  align = "center",
}: {
  frame: number;
  fps: number;
  startFrame: number;
  durationFrames: number;
  kicker?: string;
  title: string;
  accent?: string;
  top: number;
  align?: "left" | "center";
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
        left: align === "left" ? 56 : "50%",
        transform:
          align === "left"
            ? `translateX(${(1 - enter) * -50}px) scale(${0.86 + enter * 0.14})`
            : `translateX(-50%) translateY(${(1 - enter) * 24}px) scale(${0.86 + enter * 0.14})`,
        opacity: enter * exit,
        maxWidth: 860,
        padding: "16px 28px",
        borderRadius: 22,
        background: "rgba(8, 14, 20, 0.92)",
        border: `2px solid ${accent}`,
        boxShadow: `0 20px 50px rgba(0,0,0,0.72), 0 0 34px ${accent}55`,
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        textAlign: align === "left" ? "left" : "center",
        zIndex: 30,
      }}
    >
      {kicker && (
        <div
          style={{
            fontSize: 18,
            fontWeight: 800,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: accent,
            marginBottom: 4,
          }}
        >
          {kicker}
        </div>
      )}
      <div
        style={{
          fontSize: 38,
          fontWeight: 900,
          letterSpacing: "-0.02em",
          lineHeight: 1.12,
          color: "#ffffff",
          whiteSpace: "nowrap",
        }}
      >
        {title}
      </div>
    </div>
  );
}

/**
 * 4:5 (1080x1350) feed-native composition for Instagram Feed, LinkedIn, and X.
 */
export const ScorelessFeedPromo: React.FC<ScorelessFeedPromoProps> = ({
  plateFile,
  plateDurationSec,
  plateWidth,
  plateHeight,
  events,
  copyPreset,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const copy = copyPreset ? PROMO_COPY_PRESETS[copyPreset] : undefined;

  const plateFrames = Math.ceil(plateDurationSec * fps);
  const phoneEnter = spring({
    fps,
    frame: Math.max(0, frame - HOOK_FRAMES),
    config: { damping: 14, stiffness: 120 },
  });

  let tapGlow = 0;
  let tapBounce = 0;
  for (const ev of events) {
    if (ev.type !== "tap") continue;
    const evFrame = HOOK_FRAMES + Math.round(ev.sec * fps);
    const dt = frame - evFrame;
    if (dt >= 0 && dt < 18) {
      const p = Math.sin((dt / 18) * Math.PI);
      tapGlow = Math.max(tapGlow, p);
      tapBounce = Math.max(tapBounce, Math.exp(-dt * 0.25) * Math.sin(dt * 0.8));
    }
  }

  const outroStart = Math.min(525, HOOK_FRAMES + plateFrames - 18);
  const outroProgress = spring({
    fps,
    frame: Math.max(0, frame - outroStart),
    config: { damping: 14, stiffness: 130 },
  });

  const phoneScale =
    interpolate(phoneEnter, [0, 1], [0.86, 0.96]) -
    outroProgress * 0.22 +
    tapBounce * 0.01;
  const phoneY =
    interpolate(phoneEnter, [0, 1], [540, 48]) - outroProgress * 155;

  const screenAspect = plateWidth / plateHeight;
  const screenW = 470;
  const screenH = Math.round(screenW / screenAspect);

  const tapEvents = events.filter((e) => e.type === "tap");
  const scrollEvents = events.filter((e) => e.type === "scroll");
  const startTap = tapEvents.find((e) => e.label === "Start Round");
  const winTaps = tapEvents.filter(
    (e) =>
      e.label?.includes("Solid Contact") ||
      e.label?.includes("Fairway Hit") ||
      e.label?.includes("Target") ||
      e.label?.includes("3-Putt"),
  );
  const feelTap = tapEvents.find((e) => e.label?.includes("Hole Feel"));

  return (
    <AbsoluteFill style={{ backgroundColor: "#060d11", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 25% 20%, rgba(16, 185, 129, 0.24), transparent 55%), radial-gradient(circle at 80% 78%, rgba(172, 43, 251, 0.22), transparent 55%)",
          transform: `scale(${1 + Math.sin(frame * 0.02) * 0.05})`,
        }}
      />
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          backgroundPosition: `0px ${frame * 0.6}px`,
          opacity: 0.75,
        }}
      />

      <Audio
        src={staticFile("music/audiio-i-am-me.wav")}
        volume={(f) =>
          interpolate(f, [535, 552], [0.24, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
      <Sequence from={2}>
        <Audio src={staticFile("sfx/hook.wav")} volume={0.75} />
      </Sequence>
      <Sequence from={HOOK_FRAMES}>
        <Audio src={staticFile("sfx/whoosh.wav")} volume={0.55} />
      </Sequence>
      {scrollEvents.map((ev, idx) => (
        <Sequence key={`scroll-sfx-${idx}`} from={HOOK_FRAMES + Math.round(ev.sec * fps)}>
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
          <Sequence
            key={`tap-sfx-${idx}`}
            from={HOOK_FRAMES + Math.round(ev.sec * fps)}
          >
            <Audio src={staticFile(isWin ? "sfx/win.wav" : "sfx/tap.wav")} volume={isWin ? 0.78 : 0.92} />
          </Sequence>
        );
      })}

      <FeedHook
        frame={frame}
        fps={fps}
        eyebrow={copy?.hookEyebrow}
        words={copy?.hookWords}
      />

      {frame >= HOOK_FRAMES - 2 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            opacity: phoneEnter,
            transform: `translateY(${phoneY}px) scale(${phoneScale})`,
          }}
        >
          <div
            style={{
              position: "absolute",
              width: screenW + 70,
              height: screenH + 70,
              borderRadius: 64,
              background:
                "radial-gradient(circle, rgba(16,185,129,0.45), rgba(172,43,251,0.28), transparent 72%)",
              filter: "blur(50px)",
              opacity: 0.55 + tapGlow * 0.4,
            }}
          />
          <div
            style={{
              position: "relative",
              boxSizing: "border-box",
              width: screenW + 22,
              height: screenH + 22,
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
                position: "absolute",
                right: -4,
                top: 190,
                width: 4,
                height: 70,
                borderRadius: "0 4px 4px 0",
                background: "#384552",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: -4,
                top: 155,
                width: 4,
                height: 44,
                borderRadius: "4px 0 0 4px",
                background: "#384552",
              }}
            />
            <div
              style={{
                position: "absolute",
                left: -4,
                top: 210,
                width: 4,
                height: 44,
                borderRadius: "4px 0 0 4px",
                background: "#384552",
              }}
            />
            <div
              style={{
                width: screenW,
                height: screenH,
                borderRadius: 38,
                overflow: "hidden",
                background: "#0b1117",
                transform: "translateZ(0)",
                WebkitMaskImage: "-webkit-radial-gradient(white, black)",
              }}
            >
              <Sequence from={HOOK_FRAMES}>
                <OffthreadVideo
                  src={staticFile(plateFile)}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Sequence>
            </div>
          </div>
        </AbsoluteFill>
      )}

      <FeedCallout
        frame={frame}
        fps={fps}
        startFrame={HOOK_FRAMES + 6}
        durationFrames={Math.max(82, startTap ? Math.round(startTap.sec * fps) : 82)}
        kicker={copy?.setupKicker ?? "On Course"}
        title={copy?.setupTitle ?? "Pick your course in seconds"}
        accent="#ac2bfb"
        top={56}
      />

      {winTaps.length > 0 && (
        <FeedCallout
          frame={frame}
          fps={fps}
          startFrame={HOOK_FRAMES + Math.round(winTaps[0].sec * fps)}
          durationFrames={92}
          kicker={copy?.winsKicker ?? "Small Wins"}
          title={copy?.winsTitle ?? "Stack wins with one tap"}
          accent="#10b981"
          top={56}
        />
      )}

      {winTaps.map((ev, idx) => (
        <FeedCallout
          key={`feed-win-${idx}`}
          frame={frame}
          fps={fps}
          startFrame={HOOK_FRAMES + Math.round(ev.sec * fps) + 4}
          durationFrames={72}
          title={`+${idx + 1} Win Logged`}
          accent="#10b981"
          top={185 + idx * 96}
          align="left"
        />
      ))}

      {feelTap && (
        <FeedCallout
          frame={frame}
          fps={fps}
          startFrame={HOOK_FRAMES + Math.round(feelTap.sec * fps) - 6}
          durationFrames={85}
          kicker={copy?.feelKicker}
          title={copy?.feelTitle ?? "Capture your shining moments"}
          accent="#ac2bfb"
          top={56}
        />
      )}

      {outroProgress > 0.01 && (
        <div
          style={{
            position: "absolute",
            bottom: 64,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: copy?.outroBadge ? 14 : 20,
            opacity: outroProgress,
            transform: `translateY(${(1 - outroProgress) * 40}px)`,
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.75))",
            }}
          >
            <Img
              src={staticFile("brand/scorelessgolf-logo.svg")}
              style={{ width: 62, height: 62 }}
            />
            <Img
              src={staticFile("brand/scorelessgolf-wordmark-dark.svg")}
              style={{ height: 44, width: "auto" }}
            />
          </div>
          {copy?.outroBadge && (
            <div
              style={{
                padding: "6px 20px",
                borderRadius: 999,
                background: "rgba(172, 43, 251, 0.18)",
                border: "1.5px solid #ac2bfb",
                color: "#e9b3ff",
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: "0.09em",
                textTransform: "uppercase",
              }}
            >
              {copy.outroBadge}
            </div>
          )}
          <div
            style={{
              padding: "14px 36px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #10b981, #059669)",
              color: "#ffffff",
              fontSize: 28,
              fontWeight: 900,
              boxShadow: "0 12px 36px rgba(16, 185, 129, 0.5)",
            }}
          >
            {copy?.outroCta ?? "Get Early Access"}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
