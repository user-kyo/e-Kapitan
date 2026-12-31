import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { CalendarDays, CircleAlert, FileText, Printer, Smartphone } from "lucide-react";
import { HomeScreen, ServiceScreen } from "../components/AppScreens";
import { Stage } from "../components/Backdrops";
import { Phone } from "../components/Devices";
import { Pill } from "../components/Pill";
import { SceneShell } from "../components/SceneShell";
import { pop, settle } from "../components/anim";
import { C, FONT_DISPLAY } from "../theme";
import { wordAt } from "../timing";

const ID = "s05-services";

const Line: React.FC<{ verb: string; pill: React.ReactNode; at: number }> = ({ verb, pill, at }) => {
  const f = useCurrentFrame();
  const t = settle(f, at - 4, 14);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 26,
        opacity: t,
        transform: `translateX(${(1 - t) * -40}px)`,
        height: 120,
      }}
    >
      <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 92, color: C.white, letterSpacing: -2, width: 410 }}>{verb}</span>
      {pill}
    </div>
  );
};

export const S05Services: React.FC = () => {
  const f = useCurrentFrame();
  const tReq = wordAt(ID, "request", 0, 10);
  const tRep = wordAt(ID, "report", 0, 60);
  const tRes = wordAt(ID, "reserve", 0, 100);
  const tPrint = wordAt(ID, "print", 0, 140);
  const tPhone = wordAt(ID, "phone", 0, 190);

  const beats = [tReq, tRep, tRes, tPrint];
  const kinds = ["docs", "report", "court", "print"];
  let active = -1;
  beats.forEach((b, i) => {
    if (f >= b - 2) active = i;
  });

  const ic = 46;
  const phoneIn = settle(f, 0, 22);
  const tilt = Math.sin(f / 30) * 1.5;

  return (
    <SceneShell id={ID}>
      <Stage glowX={72} glowY={48} />
      <AbsoluteFill style={{ left: 150, top: 170 }}>
        <Line at={tReq} verb="Request" pill={<Pill scale={pop(f, tReq + 2)} icon={<FileText size={ic} color="#fff" />} label="clearances" />} />
        <Line at={tRep} verb="Report" pill={<Pill scale={pop(f, tRep + 2)} bg="#B7791F" icon={<CircleAlert size={ic} color="#fff" />} label="a concern" />} />
        <Line at={tRes} verb="Reserve" pill={<Pill scale={pop(f, tRes + 2)} bg="#2D5FA8" icon={<CalendarDays size={ic} color="#fff" />} label="the court" />} />
        <Line at={tPrint} verb="Print" pill={<Pill scale={pop(f, tPrint + 2)} icon={<Printer size={ic} color="#fff" />} label="for free" />} />
        <div
          style={{
            marginTop: 40,
            display: "flex",
            alignItems: "center",
            gap: 22,
            opacity: settle(f, tPhone - 12),
            transform: `translateY(${(1 - settle(f, tPhone - 12)) * 20}px)`,
          }}
        >
          <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 600, fontSize: 56, color: C.onNavy }}>all from your</span>
          <Pill scale={pop(f, tPhone - 6)} bg={C.gold} fg={C.navy} icon={<Smartphone size={40} color={C.navy} />} label="phone" size={68} />
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 1320,
          top: 90 + (1 - phoneIn) * 300,
          opacity: phoneIn,
          transform: `perspective(1600px) rotateY(-14deg) rotateX(4deg) rotate(${tilt}deg)`,
        }}
      >
        <Phone width={420}>
          {active < 0 ? <HomeScreen /> : <ServiceScreen kind={kinds[active]} />}
        </Phone>
      </div>
    </SceneShell>
  );
};
