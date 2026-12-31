import React from "react";
import { C } from "../theme";

/** Phone frame. Children render inside the screen (width × height in px). */
export const Phone: React.FC<{ width?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  width = 420,
  children,
  style,
}) => {
  const height = width * 2.05;
  const bezel = width * 0.035;
  return (
    <div
      style={{
        width,
        height,
        borderRadius: width * 0.14,
        background: "#0B1622",
        padding: bezel,
        boxShadow: "0 40px 80px rgba(0,0,0,0.45), inset 0 0 0 3px #2B3C50",
        position: "relative",
        ...style,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: width * 0.11,
          background: C.white,
          overflow: "hidden",
          position: "relative",
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: "absolute",
          top: bezel + 14,
          left: "50%",
          transform: "translateX(-50%)",
          width: width * 0.26,
          height: width * 0.06,
          borderRadius: 999,
          background: "#0B1622",
        }}
      />
    </div>
  );
};

/** Laptop frame. Children render inside the screen. */
export const Laptop: React.FC<{ width?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  width = 900,
  children,
  style,
}) => {
  const screenH = width * 0.6;
  return (
    <div style={{ width, position: "relative", ...style }}>
      <div
        style={{
          width,
          height: screenH,
          borderRadius: 22,
          background: "#0B1622",
          padding: 16,
          boxShadow: "0 40px 90px rgba(0,0,0,0.45), inset 0 0 0 3px #2B3C50",
        }}
      >
        <div style={{ width: "100%", height: "100%", borderRadius: 8, background: "#F2F4F7", overflow: "hidden", position: "relative" }}>
          {children}
        </div>
      </div>
      <div
        style={{
          width: width * 1.12,
          marginLeft: -width * 0.06,
          height: 22,
          background: "linear-gradient(#2B3C50, #16222F)",
          borderRadius: "0 0 26px 26px",
        }}
      />
    </div>
  );
};
