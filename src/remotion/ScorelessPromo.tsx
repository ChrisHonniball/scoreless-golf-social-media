import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type PromoEvent = {
  type: "goto" | "tap" | "scroll" | "navigate";
  sec: number;
  label?: string;
  path?: string;
  deltaY?: number;
};

export type ScorelessPromoProps = {
  plateFile: string;
  plateDurationSec: number;
  plateWidth: number;
  plateHeight: number;
  events: PromoEvent[];
};

const HOOK_FRAMES = 34; // ~1.13s kinetic hook lead-in before phone sweeps in
const OUTRO_FRAMES = 42; // ~1.4s closer hold

function KineticHook({ frame, fps }: { frame: number; fps: number }) {
  const words = ["STOP", "KEEPING", "SCORE."];
  const exit = interpolate(frame, [40, 56], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const exitY = interpolate(frame, [40, 56], [0, -60], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  if (exit <= 0.01) return null;

  const slash = spring({
    fps,
    frame: Math.max(0, frame - 18),
    config: { damping: 14, stiffness: 220 },
  });

  const sub = spring({
    fps,
    frame: Math.max(0, frame - 24),
    config: { damping: 14, stiffness: 160 },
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
          gap: 8,
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        }}
      >
        {words.map((w, idx) => {
          const s = spring({
            fps,
            frame: Math.max(0, frame - idx * 5),
            config: { damping: 13, stiffness: 200 },
          });
          const isScore = idx === 2;
          return (
            <div
              key={w}
              style={{
                position: "relative",
                fontSize: isScore ? 124 : 104,
                fontWeight: 900,
                letterSpacing: "-0.04em",
                lineHeight: 0.96,
                color: isScore ? "rgba(255,255,255,0.62)" : "#ffffff",
                transform: `translateY(${(1 - s) * 44}px) scale(${0.86 + s * 0.14})`,
                opacity: s,
              }}
            >
              {w}
              {isScore && (
                <div
                  style={{
                    position: "absolute",
                    left: "-4%",
                    top: "52%",
                    height: 12,
                    width: `${slash * 108}%`,
                    borderRadius: 99,
                    background: "linear-gradient(90deg, #ac2bfb, #10b981)",
                    boxShadow: "0 0 28px rgba(172, 43, 251, 0.85)",
                    transform: "rotate(-3.5deg)",
                  }}
                />
              )}
            </div>
          );
        })}

        <div
          style={{
            marginTop: 28,
            padding: "14px 28px",
            borderRadius: 999,
            background: "linear-gradient(135deg, rgba(16,185,129,0.22), rgba(172,43,251,0.22))",
            border: "1.5px solid rgba(16, 185, 129, 0.6)",
            boxShadow: "0 0 40px rgba(16, 185, 129, 0.25)",
            color: "#6ee7b7",
            fontSize: 34,
            fontWeight: 800,
            letterSpacing: "0.06em",
            transform: `translateY(${(1 - sub) * 26}px) scale(${0.9 + sub * 0.1})`,
            opacity: sub,
          }}
        >
          COUNT WINS INSTEAD
        </div>
      </div>
    </AbsoluteFill>
  );
}

function FloatingPill({
  frame,
  fps,
  startFrame,
  durationFrames,
  title,
  accent = "#10b981",
  top,
  align = "center",
}: {
  frame: number;
  fps: number;
  startFrame: number;
  durationFrames: number;
  title: string;
  accent?: string;
  top: number;
  align?: "left" | "right" | "center";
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
    [durationFrames - 10, durationFrames],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const xShift = align === "left" ? 64 : align === "right" ? -64 : 0;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: align === "left" ? 56 : undefined,
        right: align === "right" ? 56 : undefined,
        ...(align === "center" ? { left: "50%", transform: `translateX(-50%) translateY(${(1 - enter) * 28}px) scale(${0.85 + enter * 0.15})` } : {
          transform: `translateX(${(1 - enter) * xShift}px) translateY(${(1 - enter) * 18}px) scale(${0.85 + enter * 0.15})`,
        }),
        opacity: enter * exit,
        padding: "14px 26px",
        borderRadius: 999,
        background: "rgba(9, 16, 22, 0.88)",
        border: `1.5px solid ${accent}`,
        boxShadow: `0 16px 40px rgba(0,0,0,0.55), 0 0 28px ${accent}55`,
        color: "#ffffff",
        fontFamily:
          'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
        fontSize: 28,
        fontWeight: 800,
        letterSpacing: "-0.01em",
        whiteSpace: "nowrap",
        zIndex: 20,
      }}
    >
      {title}
    </div>
  );
}

export const ScorelessPromo: React.FC<ScorelessPromoProps> = ({
  plateFile,
  plateDurationSec,
  plateWidth,
  plateHeight,
  events,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const plateFrames = Math.ceil(plateDurationSec * fps);
  const phoneEnter = spring({
    fps,
    frame: Math.max(0, frame - HOOK_FRAMES),
    config: { damping: 14, stiffness: 120 },
  });

  // Subtle reactive pulse on taps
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

  // Outro pull-back
  const outroStart = HOOK_FRAMES + plateFrames - 18;
  const outroProgress = spring({
    fps,
    frame: Math.max(0, frame - outroStart),
    config: { damping: 14, stiffness: 130 },
  });

  // Clean 2D After Effects style scale/translate entrance & outro pull-back (no synthetic 3D tilt)
  const phoneScale =
    interpolate(phoneEnter, [0, 1], [0.84, 0.96]) -
    outroProgress * 0.12 +
    tapBounce * 0.01;
  const phoneY =
    interpolate(phoneEnter, [0, 1], [720, 42]) - outroProgress * 115;

  // Aspect ratio of the phone screen inside the bezel
  const screenAspect = plateWidth / plateHeight;
  const screenW = 680;
  const screenH = Math.round(screenW / screenAspect);

  // Key events for floating callouts & SFX
  const tapEvents = events.filter((e) => e.type === "tap");
  const scrollEvents = events.filter((e) => e.type === "scroll");
  const winTaps = tapEvents.filter(
    (e) =>
      e.label?.includes("Solid Contact") ||
      e.label?.includes("Fairway Hit") ||
      e.label?.includes("Target"),
  );
  const feelTap = tapEvents.find((e) => e.label?.includes("radio"));

  return (
    <AbsoluteFill style={{ backgroundColor: "#060d11", overflow: "hidden" }}>
      {/* Living ambient background */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 25% 20%, rgba(16, 185, 129, 0.22), transparent 55%), radial-gradient(circle at 80% 78%, rgba(172, 43, 251, 0.20), transparent 55%)",
          transform: `scale(${1 + Math.sin(frame * 0.02) * 0.05})`,
        }}
      />

      {/* Subtle architectural grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          backgroundPosition: `0px ${frame * 0.6}px`,
          opacity: 0.7,
        }}
      />

      {/* Sound design */}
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
          ev.label?.includes("Solid Contact") || ev.label?.includes("Fairway Hit");
        return (
          <Sequence
            key={`tap-sfx-${idx}`}
            from={HOOK_FRAMES + Math.round(ev.sec * fps)}
          >
            <Audio src={staticFile(isWin ? "sfx/win.wav" : "sfx/tap.wav")} volume={isWin ? 0.65 : 0.7} />
          </Sequence>
        );
      })}

      {/* Opening kinetic hook */}
      <KineticHook frame={frame} fps={fps} />

      {/* Flat 2D AE-style Phone Frame */}
      {frame >= HOOK_FRAMES - 2 && (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "center",
            opacity: phoneEnter,
            transform: `translateY(${phoneY}px) scale(${phoneScale})`,
          }}
        >
          {/* Ambient glow behind phone */}
          <div
            style={{
              position: "absolute",
              width: screenW + 80,
              height: screenH + 80,
              borderRadius: 72,
              background:
                "radial-gradient(circle, rgba(16,185,129,0.45), rgba(172,43,251,0.28), transparent 72%)",
              filter: "blur(56px)",
              opacity: 0.55 + tapGlow * 0.4,
            }}
          />

          {/* Clean flat AE-style Phone Frame */}
          <div
            style={{
              position: "relative",
              boxSizing: "border-box",
              width: screenW + 20,
              height: screenH + 20,
              padding: 10,
              borderRadius: 48,
              background: "linear-gradient(145deg, #1f2933, #0c1218)",
              border: "1.5px solid rgba(255, 255, 255, 0.16)",
              boxShadow:
                "0 36px 90px rgba(0,0,0,0.72), 0 0 0 1px rgba(16,185,129,0.14)",
            }}
          >
            {/* Screen */}
            <div
              style={{
                width: screenW,
                height: screenH,
                borderRadius: 38,
                overflow: "hidden",
                background: "#0b1117",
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

      {/* Floating event-synced callout badges */}
      <FloatingPill
        frame={frame}
        fps={fps}
        startFrame={HOOK_FRAMES + 8}
        durationFrames={58}
        title="2 TAPS. ZERO SCORECARD."
        accent="#ac2bfb"
        top={115}
      />

      {winTaps.map((ev, idx) => (
        <FloatingPill
          key={`win-pill-${idx}`}
          frame={frame}
          fps={fps}
          startFrame={HOOK_FRAMES + Math.round(ev.sec * fps)}
          durationFrames={42}
          title={`+${idx + 1} WIN LOGGED`}
          accent="#10b981"
          top={125 + idx * 78}
          align={idx % 2 === 0 ? "right" : "left"}
        />
      ))}

      {feelTap && (
        <FloatingPill
          frame={frame}
          fps={fps}
          startFrame={HOOK_FRAMES + Math.round(feelTap.sec * fps) - 6}
          durationFrames={56}
          title="RATE THE FEEL, NOT THE NUMBER"
          accent="#ac2bfb"
          top={120}
        />
      )}

      {/* Closer lockup */}
      {outroProgress > 0.01 && (
        <div
          style={{
            position: "absolute",
            bottom: 120,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            opacity: outroProgress,
            transform: `translateY(${(1 - outroProgress) * 50}px)`,
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "SF Pro Display", sans-serif',
          }}
        >
          <div
            style={{
              fontSize: 52,
              fontWeight: 900,
              letterSpacing: "-0.03em",
              color: "#ffffff",
              textShadow: "0 8px 30px rgba(0,0,0,0.6)",
            }}
          >
            SCORELESSGOLF
          </div>
          <div
            style={{
              padding: "16px 34px",
              borderRadius: 999,
              background: "linear-gradient(135deg, #10b981, #059669)",
              color: "#04120c",
              fontSize: 28,
              fontWeight: 800,
              boxShadow: "0 12px 36px rgba(16, 185, 129, 0.45)",
            }}
          >
            Join the Beta
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
