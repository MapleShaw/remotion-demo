import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Sequence,
  spring,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  staticFile,
  Audio,
} from "remotion";
import { loadFont, fontFamily } from "@remotion/google-fonts/Inter";

loadFont("normal", {
  subsets: ["latin"],
  weights: ["400", "700"],
});

export type SnapPromoProps = {
  tagline: string;
  features: string[];
  primary: string; // brand primary color
  secondary: string; // brand secondary color
  siteUrl: string;
  logoPath?: string;
  screenshotPath?: string;
  bgmUrl?: string;
  sfxUrl?: string;
  platformIcons?: { name: string; src: string }[];
  bpm?: number;
  beatOffset?: number;
};

// Simple mono letter icon to accompany platform badges
const LetterIcon: React.FC<{ label: string; bg: string; fg: string }> = ({ label, bg, fg }) => {
  return (
    <div
      style={{
        height: 36,
        width: 36,
        borderRadius: 10,
        background: bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
      }}
    >
      <svg width={20} height={20} viewBox="0 0 20 20">
        <text x="50%" y="55%" textAnchor="middle" dominantBaseline="middle" fill={fg} fontWeight={700} fontSize={12}>
          {label.slice(0, 1)}
        </text>
      </svg>
    </div>
  );
};

// Animated word-by-word/letter-by-letter reveal
const WordReveal: React.FC<{
  text: string;
  delayPerLetter?: number;
  fontSize?: number;
}> = ({ text, delayPerLetter = 3, fontSize = 54 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const letters = Array.from(text);
  return (
    <div style={{ display: "flex", gap: 2, fontSize, fontWeight: 900, letterSpacing: 0.5 }}>
      {letters.map((ch, i) => {
        const progress = spring({ fps, frame: frame - i * delayPerLetter, config: { damping: 200 } });
        const y = interpolate(progress, [0, 1], [18, 0]);
        const scale = interpolate(progress, [0, 1], [0.92, 1]);
        const opacity = progress;
        return (
          <span
            key={`${ch}-${i}`}
            style={{
              transform: `translateY(${y}px) scale(${scale})`,
              display: "inline-block",
              opacity,
            }}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
};

// Simple deterministic particle field for ambience
const Particles: React.FC<{ count?: number; primary: string }> = ({ count = 26, primary }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const items = useMemo(() => new Array(count).fill(0).map((_, i) => i), [count]);
  const prng = (n: number) => {
    const x = Math.sin(n * 999) * 10000;
    return x - Math.floor(x);
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {items.map((i) => {
        const baseX = prng(i + 1) * width;
        const speed = 20 + prng(i + 2) * 40; // px per second
        const size = 2 + prng(i + 3) * 4;
        const travel = ((frame * speed) / 60) % (height + 80);
        const x = baseX + Math.sin((frame + i * 10) / 40) * 16;
        const y = height - travel - 40; // float upwards
        const opacity = 0.08 + prng(i + 4) * 0.12;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              height: size,
              width: size,
              borderRadius: size,
              background: primary,
              opacity,
              filter: "blur(0.3px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Scanlines: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,0.04) 0, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 3px)`,
        mixBlendMode: "overlay",
      }}
    />
  );
};

// Utility: color mix between white and a target color
const hexToRgb = (hex: string): [number, number, number] => {
  const s = hex.replace(/^#/, "");
  const r = parseInt(s.length === 3 ? s[0] + s[0] : s.slice(0, 2), 16);
  const g = parseInt(s.length === 3 ? s[1] + s[1] : s.slice(2, 4), 16);
  const b = parseInt(s.length === 3 ? s[2] + s[2] : s.slice(4, 6), 16);
  return [r, g, b];
};
const mixToCss = (primary: string, t: number): string => {
  const [pr, pg, pb] = hexToRgb(primary);
  const r = Math.round(255 * (1 - t) + pr * t);
  const g = Math.round(255 * (1 - t) + pg * t);
  const b = Math.round(255 * (1 - t) + pb * t);
  return `rgb(${r}, ${g}, ${b})`;
};

// Simple mono SVG icons (generic, not official brand logos)
const MonoIcon: React.FC<{ name: string }> = ({ name }) => {
  switch (name) {
    case "YouTube":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <rect x="2" y="6" width="20" height="12" rx="3" fill="#fff" opacity={0.15} />
          <path d="M10 9l6 3-6 3V9z" fill="#fff" />
        </svg>
      );
    case "TikTok":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <path d="M14 4v6c0 2.21-1.79 4-4 4-1.66 0-3 1.34-3 3s1.34 3 3 3c2.76 0 5-2.24 5-5V9c1.1 0 2.1.4 3 1.2V7.7C16.7 7.2 15.3 5.9 14 4z" fill="#fff" />
        </svg>
      );
    case "Instagram":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <rect x="4" y="4" width="16" height="16" rx="4" stroke="#fff" opacity={0.9} />
          <circle cx="12" cy="12" r="4" stroke="#fff" />
          <circle cx="17" cy="7" r="1.2" fill="#fff" />
        </svg>
      );
    case "X / Twitter":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <path d="M5 5l14 14M19 5L5 19" stroke="#fff" strokeWidth={2} />
        </svg>
      );
    case "Bilibili":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <rect x="3" y="6" width="18" height="12" rx="2" stroke="#fff" />
          <path d="M7 10h2M15 10h2" stroke="#fff" strokeWidth={2} />
        </svg>
      );
    case "SoundCloud":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <path d="M4 15h14a3 3 0 100-6c-.5 0-1 .1-1.5.3A6 6 0 008 6v9H4z" fill="#fff" />
        </svg>
      );
    case "Vimeo":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <path d="M5 9c2-2 4-2 5 0l2 5 3-4c1-2 3-2 4 0-2 4-5 7-7 8-2 1-3-1-4-4l-1-5z" fill="#fff" />
        </svg>
      );
    case "Facebook":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <path d="M13 8h2V5h-2a4 4 0 00-4 4v2H7v3h2v5h3v-5h2.2l.8-3H12V9a1 1 0 011-1z" fill="#fff" />
        </svg>
      );
    case "Reddit":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="7" stroke="#fff" />
          <circle cx="9" cy="12" r="1" fill="#fff" />
          <circle cx="15" cy="12" r="1" fill="#fff" />
        </svg>
      );
    case "Twitch":
      return (
        <svg width={18} height={18} viewBox="0 0 24 24" fill="none">
          <path d="M5 5h14v8l-4 4h-4l-2 2H9v-2H5V5z" stroke="#fff" />
        </svg>
      );
    default:
      return <svg width={18} height={18}></svg>;
  }
};

const Badge: React.FC<{ text: string; delay: number; bg: string; fg: string }>
  = ({ text, delay, bg, fg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const progress = spring({ fps, frame: frame - delay, config: { damping: 200 } });
  const y = interpolate(progress, [0, 1], [40, 0]);
  const opacity = progress;
  return (
    <div
      style={{
        transform: `translateY(${y}px)`,
        opacity,
        background: bg,
        color: fg,
        padding: "10px 16px",
        borderRadius: 999,
        fontWeight: 600,
        boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
        margin: 8,
        whiteSpace: "nowrap",
      }}
    >
      {text}
    </div>
  );
};

const FeatureLine: React.FC<{ text: string; index: number; color: string }>
  = ({ text, index, color }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const delay = 10 * index;
  const progress = spring({ fps, frame: frame - delay, config: { damping: 200 } });
  const x = interpolate(progress, [0, 1], [40, 0]);
  const opacity = progress;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        transform: `translateX(${x}px)`,
        opacity,
        marginBottom: 10,
      }}
    >
      <div
        style={{
          height: 8,
          width: 8,
          borderRadius: 8,
          background: color,
          boxShadow: "0 0 0 6px rgba(0,0,0,0.06)",
        }}
      />
      <div style={{ fontSize: 28, fontWeight: 600 }}>{text}</div>
    </div>
  );
};

export const SnapMediaPromo: React.FC<SnapPromoProps> = ({
  tagline,
  features,
  primary,
  secondary,
  siteUrl,
  logoPath,
  screenshotPath,
  bgmUrl,
  sfxUrl,
  platformIcons,
  bpm = 100,
  beatOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  

  const intro = spring({ fps, frame, config: { damping: 200 } });
  const logoScale = interpolate(intro, [0, 1], [0.5, 1]);
  const logoOpacity = intro;
  const logoY = interpolate(intro, [0, 1], [20, 0]);

  const fade = 12;
  const scene1Start = 0;
  const scene1Duration = 70;
  const scene2Start = scene1Start + scene1Duration;
  const scene2Duration = 100;
  const scene3Start = scene2Start + scene2Duration;
  const scene3Duration = 110;
  const scene4Start = scene3Start + scene3Duration;
  const scene4Duration = 100;
  const scene5Start = scene4Start + scene4Duration;
  const scene5Duration = 70;

  const gradient = useMemo(() => {
    const t = frame / 60;
    const x1 = width * (0.2 + 0.02 * Math.sin(t));
    const y1 = height * (0.2 + 0.02 * Math.cos(t * 1.3));
    const x2 = width * (0.8 + 0.02 * Math.cos(t * 0.8));
    const y2 = height * (0.3 + 0.02 * Math.sin(t * 1.1));
    return `radial-gradient(1200px 600px at ${x1}px ${y1}px, ${primary}, transparent 60%),
            radial-gradient(1000px 500px at ${x2}px ${y2}px, ${secondary}, transparent 60%),
            linear-gradient(180deg, #0b0f17 0%, #0b111a 100%)`;
  }, [primary, secondary, width, height, frame]);

  const headlineOpacity = useMemo(() => {
    const local = frame - scene2Start;
    const appear = spring({ fps, frame: local, config: { damping: 200 } });
    const disappear = interpolate(local, [scene2Duration - fade, scene2Duration], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return Math.max(0, Math.min(1, Math.min(appear, disappear)));
  }, [fps, frame, scene2Start, scene2Duration]);

  // Beat helpers for keyword pulse / transitions
  const secondsPerBeat = 60 / bpm;
  const framesPerBeat = secondsPerBeat * fps;
  const beatProgress = ((frame - beatOffset) % framesPerBeat) / framesPerBeat; // 0..1
  const beatPulse = 1 + Math.sin(beatProgress * Math.PI * 2) * 0.14;
  const beatProgressSlow = ((frame - beatOffset) % (framesPerBeat * 2)) / (framesPerBeat * 2);
  const beatPulseSlow = 1 + Math.sin(beatProgressSlow * Math.PI * 2) * 0.10;

  const bgmSrc = bgmUrl ?? staticFile("/audio/bgm.MP3");
  const sfxSrc = sfxUrl ?? staticFile("/audio/click.MP3");

  return (
    <AbsoluteFill
      style={{
        background: gradient,
        color: "#fff",
        fontFamily,
      }}
    >
      <Particles primary={primary} />
      <Scanlines />
      {/* BGM with Range support in both Studio (staticFile) and Next (API override) */}
      {bgmSrc ? <Audio src={bgmSrc} /> : null}

      {/* Scene 1: Brand reveal (Logo + Wordmark) */}
      <Sequence durationInFrames={scene1Duration}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              transform: `translateY(${logoY}px) scale(${logoScale})`,
              opacity: logoOpacity,
            }}
          >
            <div
              style={{
                height: 72,
                width: 72,
                borderRadius: 16,
                overflow: "hidden",
                boxShadow: "0 20px 90px rgba(0,0,0,0.35)",
              }}
            >
              <img
                alt="snapmedia logo"
                src={logoPath ?? staticFile("/snapmedia-logo.png")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <WordReveal text="SnapMedia" fontSize={54} />
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Transition: RGB split blur */}
      <Sequence from={scene2Start - 6} durationInFrames={6}>
        <AbsoluteFill
          style={{
            backdropFilter: `blur(${interpolate(frame - (scene2Start - 6), [0, 6], [0, 4])}px)`,
            mixBlendMode: "screen",
          }}
        />
      </Sequence>

      {/* Scene 2: Titles */}
      <Sequence from={scene2Start} durationInFrames={scene2Duration}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          {(() => {
            const brandIdx = tagline.indexOf("SnapMedia");
            const body = brandIdx >= 0 ? tagline.slice(0, brandIdx).replace(/[，,]\s*$/, "") : tagline;
            const brandline = brandIdx >= 0 ? tagline.slice(brandIdx).trim() : "SnapMedia - Media in a Snap!";
            const commaIdx = body.indexOf("，");
            const mainTitle = commaIdx >= 0 ? body.slice(0, commaIdx) : body;
            const subTitle = commaIdx >= 0 ? body.slice(commaIdx + 1).trim() : "";
            const local = frame - scene2Start;
            const subProgress = spring({ fps, frame: local - 10, config: { damping: 200 } });
            return (
              <>
                <div
                  style={{
                    fontSize: 60,
                    fontWeight: 900,
                    letterSpacing: 0.5,
                    textAlign: "center",
                    lineHeight: 1.1,
                    opacity: headlineOpacity,
                    textShadow: "0 20px 80px rgba(0,0,0,0.35)",
                  }}
                >
                  {mainTitle}
                </div>
                {subTitle ? (
                  <div
                    style={{
                      marginTop: 14,
                      fontSize: 28,
                      fontWeight: 600,
                      opacity: subProgress,
                    }}
                  >
                    {(() => {
                      const firstComma = subTitle.indexOf("，");
                      const lead = firstComma >= 0 ? subTitle.slice(0, firstComma) : "";
                      const rest = firstComma >= 0 ? subTitle.slice(firstComma + 1).trim() : subTitle;
                      const parts = rest
                        .split(/[•·]/)
                        .map((s) => s.trim())
                        .filter(Boolean);
                      return (
                        <>
                          {lead ? <span style={{ marginRight: 6 }}>{lead}，</span> : null}
                          {parts.map((p, i) => {
                            const pulse = 1 + Math.sin((frame + i * 12) / 10) * 0.06;
                            const hue = interpolate(beatProgress, [0, 1], [0, 1]);
                            const color = mixToCss(primary, hue);
                            return (
                              <span key={p} style={{ display: "inline-block", transform: `scale(${pulse})`, margin: "0 6px", color }}>
                                {p}
                              </span>
                            );
                          }).reduce((acc, cur, idx) => (
                            idx === 0 ? [cur] : [...acc, <span key={`dot-${idx}`}> • </span>, cur]
                          ), [] as React.ReactNode[])}
                        </>
                      );
                    })()}
                  </div>
                ) : null}
                <div
                  style={{
                    position: "absolute",
                    bottom: 36,
                    left: 0,
                    right: 0,
                    textAlign: "center",
                    fontSize: 22,
                    opacity: subProgress,
                  }}
                >
                  {brandline}
                </div>
              </>
            );
          })()}
        </AbsoluteFill>
      </Sequence>

      {/* Transition: diagonal wipe */}
      <Sequence from={scene3Start - 10} durationInFrames={10}>
        <AbsoluteFill>
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(135deg, ${mixToCss(primary, 0.6)}, transparent)`,
              transform: `translateX(${interpolate(frame - (scene3Start - 10), [0, 10], [-100, 100])}%)`,
              opacity: 0.35,
              mixBlendMode: "screen",
            }}
          />
        </AbsoluteFill>
      </Sequence>

      {/* Scene 3: Screenshot showcase + Supported platforms badges */}
      <Sequence from={scene3Start} durationInFrames={scene3Duration}>
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", gap: 28, alignItems: "center", justifyContent: "center" }}>
            <div
              style={{
                height: 360,
                width: 640,
                borderRadius: 18,
                overflow: "hidden",
                boxShadow: `0 30px 120px rgba(0,0,0,0.35)`,
              }}
            >
              <img
                alt="snapmedia screen"
                src={screenshotPath ?? staticFile("/snapmedia-screen.png")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 10,
                alignItems: "center",
                justifyItems: "start",
                width: 380,
              }}
            >
              {(platformIcons && platformIcons.length > 0
                ? platformIcons.map((icon, i) => (
                    <div key={icon.name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <LetterIcon label={icon.name} bg="rgba(255,255,255,0.1)" fg="#fff" />
                      <Badge text={icon.name} delay={i * 4} bg="rgba(255,255,255,0.08)" fg="#fff" />
                    </div>
                  ))
                : [
                    "YouTube",
                    "TikTok",
                    "Instagram",
                    "X / Twitter",
                    "Bilibili",
                    "SoundCloud",
                    "Vimeo",
                    "Facebook",
                    "Reddit",
                    "Twitch",
                  ].map((name, i) => (
                    <div key={name} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ height: 36, width: 36, borderRadius: 10, background: "rgba(255,255,255,0.1)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <MonoIcon name={name} />
                      </div>
                      <Badge text={name} delay={i * 4} bg="rgba(255,255,255,0.08)" fg="#fff" />
                    </div>
                  )))}
            </div>
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Transition: glitch lines */}
      <Sequence from={scene4Start - 6} durationInFrames={6}>
        <AbsoluteFill
          style={{
            background: `repeating-linear-gradient(0deg, rgba(255,255,255,0.2) 0, rgba(255,255,255,0.2) 1px, transparent 1px, transparent 3px)`,
            opacity: interpolate(frame - (scene4Start - 6), [0, 6], [0.5, 0], { extrapolateRight: "clamp" }),
          }}
        />
      </Sequence>

      {/* Scene 4: Feature list */}
      <Sequence from={scene4Start} durationInFrames={scene4Duration}>
        <AbsoluteFill style={{ justifyContent: "center" }}>
          <div style={{ marginLeft: 120 }}>
            {features.map((f, i) => (
              <div key={f} style={{ transform: `scale(${1 + (i % 2 === 0 ? 0.02 : -0.02) * Math.sin((frame - scene4Start) / 15)})` }}>
                <FeatureLine text={f} index={i} color={secondary} />
              </div>
            ))}
          </div>
        </AbsoluteFill>
      </Sequence>

      {/* Scene 5: CTA */}
      {/* Cyber transition (glitch) before CTA */}
      <Sequence from={scene5Start - 8} durationInFrames={8}>
        <AbsoluteFill
          style={{
            background: `repeating-linear-gradient(90deg, rgba(255,255,255,0.08) 0, rgba(255,255,255,0.08) 2px, transparent 2px, transparent 4px)`,
            mixBlendMode: "overlay",
            opacity: interpolate(frame - (scene5Start - 8), [0, 8], [0.6, 0], { extrapolateRight: "clamp" }),
          }}
        />
      </Sequence>

      <Sequence from={scene5Start} durationInFrames={scene5Duration}>
        {sfxSrc ? <Audio src={sfxSrc} startFrom={0} /> : null}
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              background: `linear-gradient(135deg, rgba(255,255,255,0.14), rgba(255,255,255,0.06))`,
              padding: "18px 28px",
              borderRadius: 999,
              fontSize: 26,
              fontWeight: 700,
              boxShadow: `0 18px 70px rgba(0,0,0,0.25), 0 0 ${interpolate(beatProgressSlow, [0, 1], [0, 8])}px ${primary}`,
              backdropFilter: "blur(6px)",
              transform: `scale(${1 + (beatPulseSlow - 1) * 0.4})`,
            }}
          >
            <span>立即开始</span>
            <span style={{ opacity: 0.8 }}>{siteUrl}</span>
          </div>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};


