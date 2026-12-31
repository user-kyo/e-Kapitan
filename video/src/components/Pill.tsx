import React from "react";
import { C, FONT_DISPLAY } from "../theme";

/** Inline icon pill used inside headlines: "Request a [📄 clearance]". */
export const Pill: React.FC<{
  icon: React.ReactNode;
  label: string;
  bg?: string;
  fg?: string;
  scale?: number;
  size?: number;
}> = ({ icon, label, bg = C.green, fg = C.white, scale = 1, size = 76 }) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: size * 0.22,
      background: bg,
      color: fg,
      borderRadius: 999,
      padding: `${size * 0.1}px ${size * 0.42}px ${size * 0.1}px ${size * 0.26}px`,
      fontFamily: FONT_DISPLAY,
      fontWeight: 700,
      fontSize: size * 0.82,
      lineHeight: 1.15,
      transform: `scale(${scale})`,
      transformOrigin: "left center",
      opacity: Math.min(1, scale * 1.6),
      verticalAlign: "middle",
      whiteSpace: "nowrap",
      boxShadow: "0 14px 30px rgba(0,0,0,0.25)",
    }}
  >
    <span
      style={{
        display: "inline-flex",
        width: size * 0.82,
        height: size * 0.82,
        borderRadius: "50%",
        background: "rgba(255,255,255,0.18)",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {icon}
    </span>
    {label}
  </span>
);

/** Small status chip (e.g. "Ready for pickup"). */
export const Chip: React.FC<{ text: string; dot?: string; bg?: string; fg?: string; size?: number; style?: React.CSSProperties }> = ({
  text,
  dot = C.greenBright,
  bg = "#13304E",
  fg = C.onNavy,
  size = 30,
  style,
}) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: size * 0.45,
      background: bg,
      color: fg,
      border: `2px solid ${C.navyLine}`,
      borderRadius: size * 0.5,
      padding: `${size * 0.35}px ${size * 0.7}px`,
      fontFamily: FONT_DISPLAY,
      fontWeight: 600,
      fontSize: size,
      whiteSpace: "nowrap",
      boxShadow: "0 16px 34px rgba(0,0,0,0.35)",
      ...style,
    }}
  >
    <span style={{ width: size * 0.42, height: size * 0.42, borderRadius: "50%", background: dot }} />
    {text}
  </div>
);
