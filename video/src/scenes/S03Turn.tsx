import React from "react";
import { AbsoluteFill, Easing, useCurrentFrame } from "remotion";
import { Particles, Sky } from "../components/Backdrops";
import { Cork, Note } from "../components/Paper";
import { SceneShell } from "../components/SceneShell";
import { pop, prog, settle } from "../components/anim";
import { C, FONT_DISPLAY } from "../theme";
import { getScene, LEAD, wordAt } from "../timing";

const ID = "s03-turn";

/** Words rise in one by one as they are spoken. */
const KineticLine: React.FC<{ words: { text: string; at: number; gold?: boolean }[]; size: number }> = ({ words, size }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: `0 ${size * 0.28}px` }}>
      {words.map((w, i) => {
        const t = settle(f, w.at - 3, 14);
        return (
          <span
            key={i}
            style={{
              fontFamily: FONT_DISPLAY,
              fontWeight: 800,
              fontSize: size,
              letterSpacing: -size * 0.03,
              color: w.gold ? C.gold : C.white,
              transform: `translateY(${(1 - t) * 40}px)`,
              opacity: t,
              display: "inline-block",
              textShadow: "0 8px 30px rgba(0,0,0,0.35)",
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

export const S03Turn: React.FC = () => {
  const f = useCurrentFrame();
  const blow = prog(f, 2, 26, Easing.in(Easing.cubic));
  const rise = prog(f, 4, 70);
  const end = LEAD + Math.round((getScene(ID).durationMs / 1000) * 30);

  const notes = [
    { x: 160, y: 160, r: -4, c: C.paperWhite, dx: -700, dy: -900, rr: -70 },
    { x: 720, y: 190, r: 3, c: C.stickyYellow, dx: 200, dy: -1100, rr: 50 },
    { x: 1320, y: 360, r: 5, c: C.paperWhite, dx: 900, dy: -800, rr: 90 },
    { x: 760, y: 580, r: -6, c: C.paperWhite, dx: -300, dy: -1300, rr: -110 },
  ];

  const q = (w: string, n = 0) => wordAt(ID, w, n, 30);
  return (
    <SceneShell id={ID}>
      <Sky rise={rise} />
      <Particles />
      {/* the cork board blows away */}
      <AbsoluteFill style={{ transform: `translateY(${-blow * 1400}px) rotate(${-blow * 6}deg)`, opacity: 1 - blow }}>
        <Cork />
      </AbsoluteFill>
      {notes.map((n, i) => (
        <Note
          key={i}
          x={n.x + n.dx * blow}
          y={n.y + n.dy * blow}
          w={380}
          h={260}
          rotate={n.r + n.rr * blow}
          color={n.c}
          opacity={1 - blow}
        >
          <div style={{ height: 3, background: "#C9BFA6", width: "80%", marginTop: 40 }} />
          <div style={{ height: 3, background: "#C9BFA6", width: "60%", marginTop: 30 }} />
        </Note>
      ))}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", padding: "0 160px", flexDirection: "column", gap: 10, top: -60 }}>
        <div style={{ opacity: settle(f, q("so") - 2), fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 52, color: C.goldSoft, marginBottom: 10 }}>
          So we asked:
        </div>
        <KineticLine
          size={118}
          words={[
            { text: "What", at: q("what") },
            { text: "if", at: q("if") },
            { text: "the", at: q("the") },
            { text: "barangay", at: q("barangay"), gold: true },
          ]}
        />
        <KineticLine
          size={118}
          words={[
            { text: "could", at: q("could") },
            { text: "come", at: q("come") },
            { text: "to", at: q("to") },
            { text: "you?", at: q("you"), gold: true },
          ]}
        />
        <div
          style={{
            marginTop: 40,
            fontFamily: FONT_DISPLAY,
            fontWeight: 600,
            fontSize: 46,
            color: C.white,
            opacity: settle(f, end - 2),
            transform: `scale(${0.9 + 0.1 * pop(f, end - 2)})`,
            letterSpacing: 1,
          }}
        >
          So we built…
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
