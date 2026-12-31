import React from "react";
import { C, FONT_DISPLAY } from "../theme";

/** The eKapitan mark: a roof (the hall) over a tap with its ripple. Same geometry as the app's favicon. */
export const LogoMark: React.FC<{ size: number; ripple?: number; bg?: string }> = ({ size, ripple = 1, bg = C.navy }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" style={{ display: "block" }}>
    <rect width="64" height="64" rx="16" fill={bg} />
    <circle cx="32" cy="40" r={11 * ripple} fill="none" stroke="#FFFFFF" strokeOpacity={0.35 * Math.min(1, 2 - ripple)} strokeWidth="2.5" />
    <path d="M17 31.5 32 18.5l15 13" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="32" cy="40" r="5.5" fill="#FFFFFF" />
  </svg>
);

export const Wordmark: React.FC<{ size: number; color?: string }> = ({ size, color = C.white }) => (
  <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: size, color, letterSpacing: -size * 0.02 }}>eKapitan</span>
);
