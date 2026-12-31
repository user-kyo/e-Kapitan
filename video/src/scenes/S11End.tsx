import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Clouds, Particles, Sky } from "../components/Backdrops";
import { LogoMark, Wordmark } from "../components/Brand";
import { SceneShell } from "../components/SceneShell";
import { exitAt, pop, settle } from "../components/anim";
import { C, FONT_DISPLAY } from "../theme";
import { wordAt } from "../timing";

const ID = "s11-end";

const Stamp: React.FC<{ text: string; at: number; out: number; gold?: boolean }> = ({ text, at, out, gold }) => {
  const f = useCurrentFrame();
  const s = pop(f, at - 3, 9);
  const o = exitAt(f, out, 8);
  return (
    <div
      style={{
        fontFamily: FONT_DISPLAY,
        fontWeight: 800,
        fontSize: 120,
        letterSpacing: -3,
        color: gold ? C.gold : C.white,
        transform: `scale(${1.6 - 0.6 * s})`,
        opacity: Math.min(1, s * 1.5) * o,
        textShadow: "0 10px 40px rgba(0,0,0,0.35)",
        lineHeight: 1.1,
      }}
    >
      {text}
    </div>
  );
};

export const S11End: React.FC = () => {
  const f = useCurrentFrame();
  const tLess = wordAt(ID, "less", 0, 10);
  const tShort = wordAt(ID, "shorter", 0, 40);
  const tBetter = wordAt(ID, "better", 0, 70);
  const tName = wordAt(ID, "ekapitan", 0, 100);
  const tYour = wordAt(ID, "your", 0, 120);

  const logo = pop(f, tName - 4, 10);
  const word = settle(f, tName);

  return (
    <SceneShell id={ID}>
      <Sky rise={1} />
      <Particles />
      <Clouds y={860} drift={-f * 1.2} opacity={0.9} />
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: -60 }}>
        <Stamp text="Less paper." at={tLess} out={tName - 10} />
        <Stamp text="Shorter lines." at={tShort} out={tName - 10} />
        <Stamp text="Better service." at={tBetter} out={tName - 10} gold />
      </AbsoluteFill>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: -40 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
          <div style={{ transform: `scale(${logo})` }}>
            <LogoMark size={200} />
          </div>
          <div style={{ opacity: word, transform: `translateX(${(1 - word) * -40}px)` }}>
            <Wordmark size={180} />
          </div>
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 700,
            fontSize: 72,
            color: C.white,
            marginTop: 30,
            opacity: settle(f, tYour - 2),
            transform: `translateY(${(1 - settle(f, tYour - 2)) * 24}px)`,
          }}
        >
          Your barangay, <span style={{ color: C.gold }}>a tap away.</span>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
