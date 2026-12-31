import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Languages, Sparkles } from "lucide-react";
import { ChatScreen } from "../components/AppScreens";
import { Stage } from "../components/Backdrops";
import { Phone } from "../components/Devices";
import { Pill } from "../components/Pill";
import { SceneShell } from "../components/SceneShell";
import { pop, prog, settle } from "../components/anim";
import { C, FONT_DISPLAY } from "../theme";
import { wordAt } from "../timing";

const ID = "s07-ai";

const MESSAGES: { from: "me" | "ai"; text: string }[] = [
  { from: "me", text: "How do I request a barangay clearance?" },
  { from: "ai", text: "Open Documents, choose Barangay Clearance, then submit. You'll get a tracking number." },
  { from: "me", text: "Pwede ko po bang i-track ang request ko?" },
  { from: "ai", text: "Opo! Pumunta sa My Requests para makita ang status." },
];

export const S07AI: React.FC = () => {
  const f = useCurrentFrame();
  const tAsk = wordAt(ID, "ask", 0, 18);
  const tEnglish = wordAt(ID, "english", 0, 50);
  const tFil = wordAt(ID, "filipino", 0, 70);
  const tAnswers = wordAt(ID, "answers", 0, 100);

  // chat timeline
  const m1 = 4;
  const a1 = tAsk + 8;
  const m2 = tFil - 4;
  const a2 = tAnswers + 6;
  let shown = 0;
  let typed = 1;
  let typing = false;
  if (f >= m1) { shown = 1; typed = prog(f, m1, m1 + 18); }
  if (f >= a1 - 10 && f < a1) typing = true;
  if (f >= a1) shown = 2;
  if (f >= m2) { shown = 3; typed = prog(f, m2, m2 + 18); }
  if (f >= a2 - 10 && f < a2) typing = true;
  if (f >= a2) shown = 4;

  const phoneIn = settle(f, 0, 22);

  return (
    <SceneShell id={ID}>
      <Stage glowX={30} glowY={50} />
      <div
        style={{
          position: "absolute",
          left: 200,
          top: 80 + (1 - phoneIn) * 300,
          opacity: phoneIn,
          transform: `perspective(1600px) rotateY(12deg) rotate(${Math.sin(f / 30) * 1.2}deg)`,
        }}
      >
        <Phone width={420}>
          <ChatScreen messages={MESSAGES} shown={shown} typed={typed} typing={typing} />
        </Phone>
      </div>
      <AbsoluteFill style={{ left: 820, top: 200, width: 980 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 52, color: C.onNavy, opacity: settle(f, 2) }}>Questions? Ask</div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 800,
            fontSize: 112,
            color: C.white,
            letterSpacing: -3,
            lineHeight: 1.05,
            marginTop: 6,
            opacity: settle(f, tAsk - 2),
            transform: `translateY(${(1 - settle(f, tAsk - 2)) * 30}px)`,
          }}
        >
          Ka-Barangay <span style={{ color: C.gold }}>AI</span>
        </div>
        <div style={{ display: "flex", gap: 22, marginTop: 44, alignItems: "center" }}>
          <Pill scale={pop(f, tEnglish - 2)} bg="#2D5FA8" icon={<Languages size={40} color="#fff" />} label="English" size={66} />
          <Pill scale={pop(f, tFil - 2)} bg={C.green} icon={<Languages size={40} color="#fff" />} label="Filipino" size={66} />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            marginTop: 50,
            fontFamily: FONT_DISPLAY,
            fontWeight: 600,
            fontSize: 44,
            color: C.white,
            opacity: settle(f, tAnswers - 2),
          }}
        >
          <Sparkles size={44} color={C.gold} />
          Answers from your barangay's own info
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
