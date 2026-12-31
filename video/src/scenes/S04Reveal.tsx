import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { HomeScreen } from "../components/AppScreens";
import { Clouds, Particles, Sky } from "../components/Backdrops";
import { LogoMark, Wordmark } from "../components/Brand";
import { Phone } from "../components/Devices";
import { SceneShell } from "../components/SceneShell";
import { pop, settle } from "../components/anim";
import { C, FONT_DISPLAY } from "../theme";
import { wordAt } from "../timing";

const ID = "s04-reveal";

export const S04Reveal: React.FC = () => {
  const f = useCurrentFrame();
  const tMeet = wordAt(ID, "meet", 0, 10);
  const tName = wordAt(ID, "ekapitan", 0, 22);
  const tYour = wordAt(ID, "your", 0, 50);
  const tTap = wordAt(ID, "tap", 0, 70);

  const up = settle(f, 0, 34);
  const float = Math.sin(f / 22) * 10;
  const ripple = 1 + ((Math.max(0, f - tTap) % 30) / 30) * 0.6 * (f > tTap ? 1 : 0);

  return (
    <SceneShell id={ID}>
      <Sky rise={1} />
      <Particles count={26} />
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: 1120,
            top: interpolate(up, [0, 1], [1100, 120]) + float,
            transform: `rotate(${interpolate(up, [0, 1], [-14, -6])}deg)`,
          }}
        >
          <Phone width={430}>
            <HomeScreen />
          </Phone>
        </div>
      </AbsoluteFill>
      <Clouds y={800} drift={-f * 1.2} />
      <AbsoluteFill style={{ left: 170, top: 270, width: 900 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 56, color: C.goldSoft, opacity: settle(f, tMeet - 3) }}>Meet</div>
        <div style={{ display: "flex", alignItems: "center", gap: 34, marginTop: 10 }}>
          <div style={{ transform: `scale(${pop(f, tName - 4, 10)})` }}>
            <LogoMark size={170} ripple={ripple} />
          </div>
          <div style={{ opacity: settle(f, tName), transform: `translateX(${(1 - settle(f, tName)) * -30}px)` }}>
            <Wordmark size={150} />
          </div>
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontWeight: 700,
            fontSize: 70,
            color: C.white,
            marginTop: 34,
            lineHeight: 1.1,
            opacity: settle(f, tYour - 2),
            transform: `translateY(${(1 - settle(f, tYour - 2)) * 24}px)`,
          }}
        >
          Your barangay,
          <br />
          <span style={{ color: C.gold }}>a tap away.</span>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
