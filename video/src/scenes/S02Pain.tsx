import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Cork, Note, Sticker } from "../components/Paper";
import { SceneShell } from "../components/SceneShell";
import { pop, prog } from "../components/anim";
import { C, FONT_DISPLAY } from "../theme";
import { wordAt } from "../timing";

const ID = "s02-pain";

const Clock: React.FC<{ spin: number }> = ({ spin }) => (
  <svg width="300" height="300" viewBox="0 0 300 300">
    <circle cx="150" cy="150" r="138" fill={C.paperWhite} stroke={C.navy} strokeWidth="10" />
    {new Array(12).fill(0).map((_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <line key={i} x1={150 + Math.sin(a) * 110} y1={150 - Math.cos(a) * 110} x2={150 + Math.sin(a) * 124} y2={150 - Math.cos(a) * 124} stroke={C.navy} strokeWidth="6" strokeLinecap="round" />;
    })}
    <line x1="150" y1="150" x2={150 + Math.sin(spin / 12) * 62} y2={150 - Math.cos(spin / 12) * 62} stroke={C.navy} strokeWidth="12" strokeLinecap="round" />
    <line x1="150" y1="150" x2={150 + Math.sin(spin) * 96} y2={150 - Math.cos(spin) * 96} stroke={C.pinRed} strokeWidth="7" strokeLinecap="round" />
    <circle cx="150" cy="150" r="12" fill={C.navy} />
  </svg>
);

const Logbook: React.FC<{ flip: number }> = ({ flip }) => (
  <div style={{ position: "relative", width: 520, height: 330 }}>
    <div style={{ position: "absolute", inset: 0, background: "#5B3A1E", borderRadius: 14, boxShadow: "0 22px 34px rgba(30,15,5,0.5)" }} />
    <div style={{ position: "absolute", left: 18, top: 14, right: 18, bottom: 18, display: "flex", gap: 6 }}>
      {[0, 1].map((side) => (
        <div key={side} style={{ flex: 1, background: "#F7F0DC", borderRadius: 6, padding: "26px 22px", boxSizing: "border-box" }}>
          {new Array(9).fill(0).map((_, i) => (
            <div key={i} style={{ height: 3, background: "#B9AE94", marginBottom: 24, width: `${60 + ((i * 37 + side * 13) % 40)}%` }} />
          ))}
        </div>
      ))}
    </div>
    {/* flipping page */}
    <div
      style={{
        position: "absolute",
        left: 260,
        top: 14,
        width: 242,
        bottom: 18,
        background: "#FBF6E6",
        borderRadius: 6,
        transformOrigin: "left center",
        transform: `perspective(900px) rotateY(${-flip * 180}deg)`,
        boxShadow: "0 0 12px rgba(0,0,0,0.15)",
      }}
    />
  </div>
);

export const S02Pain: React.FC = () => {
  const f = useCurrentFrame();
  const tClear = wordAt(ID, "clearance", 0, 10);
  const tMissing = wordAt(ID, "missing", 0, 80);
  const tTomorrow = wordAt(ID, "tomorrow", 0, 120);
  const tStaff = wordAt(ID, "staff", 0, 170);
  const tLog = wordAt(ID, "logbooks", 0, 200);
  const tOne = wordAt(ID, "one", 1, 240);

  const push = interpolate(f, [0, 320], [1.02, 1.08], { extrapolateRight: "clamp" });
  const spin = interpolate(f, [tClear, tMissing], [0, Math.PI * 2 * 9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const flips = ((f - tLog) / 9) % 1;

  return (
    <SceneShell id={ID}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <Cork />
        {/* beat 1: a whole morning */}
        <Note x={140} y={140} w={420} h={470} rotate={-4} scale={pop(f, tClear - 6)} color={C.paperWhite}>
          <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>
            <Clock spin={spin} />
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 34, textAlign: "center", marginTop: 18, color: C.navy, lineHeight: 1.2 }}>
            1 clearance =<br />1 whole morning
          </div>
        </Note>
        {/* beat 2: come back tomorrow */}
        <Note x={700} y={170} w={500} h={300} rotate={3} scale={pop(f, tMissing - 4)} color={C.stickyYellow} pin={C.navy}>
          <div style={{ fontSize: 64, lineHeight: 1.15, marginTop: 22, textAlign: "center" }}>
            Come back
            <br />
            tomorrow.
          </div>
        </Note>
        <Note x={720} y={560} w={470} h={210} rotate={-6} scale={pop(f, tMissing + 6)} color={C.paperWhite} pin={C.green}>
          <div style={{ fontSize: 32, lineHeight: 1.35 }}>
            Requirement missing:
            <br />
            <b>2 valid IDs + photocopy</b>
          </div>
        </Note>
        {/* beat 3: staff and logbooks */}
        <div
          style={{
            position: "absolute",
            left: 1300,
            top: 380,
            transform: `rotate(5deg) scale(${pop(f, tStaff - 2)})`,
            opacity: prog(f, tStaff - 2, tStaff + 4),
          }}
        >
          <Logbook flip={f > tLog ? flips : 0} />
          <div
            style={{
              position: "absolute",
              left: 110,
              top: -150,
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontSize: 54,
              color: C.paperWhite,
              transform: "rotate(-3deg)",
              textShadow: "0 4px 10px rgba(0,0,0,0.4)",
            }}
          >
            LOGBOOK 2019–2026
          </div>
        </div>
      </AbsoluteFill>
      <Sticker text="AGAIN?" x={1250} y={120} rotate={8} scale={pop(f, tTomorrow + 2, 9)} size={110} />
      <Sticker text="WHERE IS IT?" x={1560} y={860} rotate={4} scale={pop(f, tOne, 9)} size={70} bg={C.paperWhite} fg={C.navy} />
    </SceneShell>
  );
};
