import React from "react";
import { random } from "remotion";
import { C, FONT_DISPLAY } from "../theme";

/** Cork board background with deterministic speckles. */
export const Cork: React.FC = () => {
  const dots = new Array(260).fill(0).map((_, i) => ({
    x: random(`cx${i}`) * 1920,
    y: random(`cy${i}`) * 1080,
    r: 1.5 + random(`cr${i}`) * 3.5,
    o: 0.25 + random(`co${i}`) * 0.4,
    dark: random(`cd${i}`) > 0.5,
  }));
  return (
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 40%, #C2844A 0%, ${C.cork} 55%, ${C.corkDark} 100%)` }}>
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={d.dark ? "#7E4F25" : "#D9A066"} opacity={d.o} />
        ))}
      </svg>
      <div style={{ position: "absolute", inset: 0, boxShadow: "inset 0 0 220px rgba(40,20,5,0.55)" }} />
    </div>
  );
};

export const Pin: React.FC<{ color?: string; size?: number }> = ({ color = C.pinRed, size = 26 }) => (
  <div
    style={{
      position: "absolute",
      top: -size * 0.35,
      left: "50%",
      marginLeft: -size / 2,
      width: size,
      height: size,
      borderRadius: "50%",
      background: `radial-gradient(circle at 35% 30%, #fff8 0%, ${color} 35%, ${color} 100%)`,
      boxShadow: "0 6px 8px rgba(0,0,0,0.35)",
    }}
  />
);

/** A pinned paper note with handwritten-ish serif text. */
export const Note: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  rotate: number;
  color?: string;
  pin?: string;
  children: React.ReactNode;
  scale?: number;
  opacity?: number;
  extraTransform?: string;
}> = ({ x, y, w, h, rotate, color = C.paper, pin, children, scale = 1, opacity = 1, extraTransform = "" }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width: w,
      height: h,
      background: color,
      transform: `${extraTransform} rotate(${rotate}deg) scale(${scale})`,
      opacity,
      boxShadow: "0 18px 30px rgba(40,20,5,0.4), 0 2px 4px rgba(0,0,0,0.2)",
      padding: 30,
      boxSizing: "border-box",
      fontFamily: "Georgia, 'Times New Roman', serif",
      color: C.ink,
    }}
  >
    <Pin color={pin} />
    {children}
  </div>
);

/** Torn-paper sticker label that slaps on. */
export const Sticker: React.FC<{
  text: string;
  x: number;
  y: number;
  rotate: number;
  scale: number;
  bg?: string;
  fg?: string;
  size?: number;
}> = ({ text, x, y, rotate, scale, bg = C.navy, fg = C.gold, size = 92 }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`,
      opacity: Math.min(1, scale * 2),
      background: bg,
      color: fg,
      fontFamily: FONT_DISPLAY,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: -2,
      padding: "6px 38px 10px",
      clipPath:
        "polygon(0% 6%, 4% 0%, 12% 5%, 22% 0%, 34% 4%, 46% 0%, 58% 5%, 70% 0%, 82% 4%, 92% 0%, 100% 7%, 98% 50%, 100% 94%, 92% 100%, 80% 95%, 68% 100%, 56% 96%, 44% 100%, 32% 95%, 20% 100%, 8% 96%, 0% 100%, 2% 50%)",
      whiteSpace: "nowrap",
      boxShadow: "0 10px 20px rgba(0,0,0,0.3)",
    }}
  >
    {text}
  </div>
);
