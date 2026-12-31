import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Cork, Note, Sticker } from "../components/Paper";
import { SceneShell } from "../components/SceneShell";
import { pop, prog } from "../components/anim";
import { C, FONT_DISPLAY } from "../theme";
import { wordAt } from "../timing";

const ID = "s01-hook";

/** A paper-cutout person in the line. */
const Person: React.FC<{ x: number; t: number; tone: string }> = ({ x, t, tone }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      bottom: 232,
      transform: `translateX(${(1 - t) * -160}px)`,
      opacity: t,
    }}
  >
    <div style={{ width: 62, height: 62, borderRadius: "50%", background: tone, margin: "0 auto", boxShadow: "0 6px 0 rgba(0,0,0,0.15)" }} />
    <div style={{ width: 96, height: 140, borderRadius: "40px 40px 10px 10px", background: tone, marginTop: 8, boxShadow: "0 8px 0 rgba(0,0,0,0.15)" }} />
  </div>
);

export const S01Hook: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, 170], [1, 1.05], { extrapolateRight: "clamp" });
  const tSeven = wordAt(ID, "seven", 0, 10);
  const tOpen = wordAt(ID, "open", 0, 50);

  const tones = ["#2B4C6F", "#3A5A7C", "#22405F", "#4A6788", "#2B4C6F", "#365778", "#22405F", "#41607F", "#2B4C6F", "#3A5A7C"];

  return (
    <SceneShell id={ID}>
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <Cork />
        <Note x={150} y={110} w={500} h={250} rotate={-5} scale={pop(f, 0)} color={C.paperWhite}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 34, letterSpacing: 1, color: C.navy }}>OFFICE HOURS</div>
          <div style={{ fontSize: 42, marginTop: 18, whiteSpace: "nowrap" }}>8:00 AM – 5:00 PM</div>
          <div style={{ fontSize: 26, marginTop: 10, color: "#6B5A45" }}>Monday to Friday</div>
        </Note>
        <Note x={1380} y={150} w={380} h={220} rotate={6} scale={pop(f, tOpen - 4)} color={C.stickyYellow} pin={C.green}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 72, color: "#8A2A1F", textAlign: "center", marginTop: 26 }}>CLOSED</div>
        </Note>
        {tones.map((tone, i) => (
          <Person key={i} x={170 + i * 160} t={prog(f, tOpen + i * 6, tOpen + 14 + i * 6)} tone={tone} />
        ))}
        <div style={{ position: "absolute", left: 120, right: 120, bottom: 222, height: 10, background: "rgba(60,30,10,0.35)", borderRadius: 6 }} />
      </AbsoluteFill>
      <Sticker text="7:00 AM" x={960} y={430} rotate={-6} scale={pop(f, tSeven - 2, 9)} size={150} />
    </SceneShell>
  );
};
