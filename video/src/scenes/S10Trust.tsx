import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { ShieldCheck, Type, Languages } from "lucide-react";
import { Stage } from "../components/Backdrops";
import { SceneShell } from "../components/SceneShell";
import { pop, prog, settle } from "../components/anim";
import { C, FONT_BODY, FONT_DISPLAY } from "../theme";
import { wordAt } from "../timing";

const ID = "s10-trust";

const Card: React.FC<{ at: number; icon: React.ReactNode; title: string; sub: string; children: React.ReactNode }> = ({ at, icon, title, sub, children }) => {
  const f = useCurrentFrame();
  const s = pop(f, at - 6, 12);
  return (
    <div
      style={{
        width: 500,
        height: 560,
        background: "#11294A",
        border: `2px solid ${C.navyLine}`,
        borderRadius: 40,
        padding: 44,
        boxSizing: "border-box",
        transform: `translateY(${(1 - s) * 80}px) scale(${0.9 + 0.1 * s})`,
        opacity: Math.min(1, s * 1.4),
        boxShadow: "0 40px 80px rgba(0,0,0,0.4)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ width: 92, height: 92, borderRadius: 26, background: C.green, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 48, color: C.white, marginTop: 30, lineHeight: 1.1 }}>{title}</div>
      <div style={{ fontFamily: FONT_BODY, fontWeight: 500, fontSize: 28, color: C.onNavy, marginTop: 10 }}>{sub}</div>
      <div style={{ flex: 1, display: "flex", alignItems: "flex-end" }}>{children}</div>
    </div>
  );
};

const Toggle: React.FC<{ on: number; labelL?: string; labelR?: string }> = ({ on, labelL, labelR }) => (
  <div style={{ position: "relative", width: 260, height: 84, borderRadius: 999, background: interpolate(on, [0, 1], [0, 1]) > 0.5 ? C.green : "#2B4C6F", display: "flex", alignItems: "center" }}>
    {labelL ? (
      <div style={{ position: "absolute", width: "100%", display: "flex", justifyContent: "space-around", fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: C.white }}>
        <span>{labelL}</span>
        <span>{labelR}</span>
      </div>
    ) : null}
    <div
      style={{
        position: "absolute",
        left: 8 + on * (260 - 84),
        width: 68,
        height: 68,
        borderRadius: "50%",
        background: C.white,
        boxShadow: "0 6px 14px rgba(0,0,0,0.3)",
        opacity: labelL ? 0.35 : 1,
      }}
    />
  </div>
);

export const S10Trust: React.FC = () => {
  const f = useCurrentFrame();
  const tLarge = wordAt(ID, "large", 0, 20);
  const tTwo = wordAt(ID, "two", 0, 60);
  const tProt = wordAt(ID, "protected", 0, 100);
  const flip = prog(f, tLarge + 6, tLarge + 14);
  const lang = prog(f, tTwo + 8, tTwo + 16);

  return (
    <SceneShell id={ID}>
      <Stage glowY={55} />
      <AbsoluteFill style={{ top: 90, alignItems: "center" }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 76, color: C.white, letterSpacing: -2, opacity: settle(f, 0) }}>
          Built for <span style={{ color: C.gold }}>everyone</span>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 250, flexDirection: "row", justifyContent: "center", gap: 50 }}>
        <Card at={tLarge} icon={<Type size={50} color="#fff" />} title="Large text" sub="Made for seniors">
          <div style={{ display: "flex", alignItems: "flex-end", gap: 26, width: "100%" }}>
            <Toggle on={flip} />
            <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: interpolate(flip, [0, 1], [44, 96]), color: C.gold, lineHeight: 1 }}>Aa</span>
          </div>
        </Card>
        <Card at={tTwo} icon={<Languages size={50} color="#fff" />} title="Two languages" sub="English and Filipino">
          <div style={{ display: "flex", gap: 14 }}>
            {["EN", "FIL"].map((l, i) => {
              const on = i === 0 ? 1 - lang : lang;
              return (
                <div
                  key={l}
                  style={{
                    padding: "16px 34px",
                    borderRadius: 999,
                    background: on > 0.5 ? C.white : "transparent",
                    border: `3px solid ${on > 0.5 ? C.white : C.navyLine}`,
                    color: on > 0.5 ? C.navy : C.onNavy,
                    fontFamily: FONT_DISPLAY,
                    fontWeight: 700,
                    fontSize: 38,
                  }}
                >
                  {l}
                </div>
              );
            })}
          </div>
        </Card>
        <Card at={tProt} icon={<ShieldCheck size={50} color="#fff" />} title="Data protected" sub="Data Privacy Act (RA 10173)">
          <div
            style={{
              fontFamily: FONT_BODY,
              fontWeight: 600,
              fontSize: 26,
              color: C.white,
              background: "#0D2240",
              borderRadius: 20,
              padding: "18px 22px",
              lineHeight: 1.45,
              transform: `scale(${pop(f, tProt + 8)})`,
              transformOrigin: "left bottom",
            }}
          >
            Masked AI requests
            <br />
            Audit log of record access
          </div>
        </Card>
      </AbsoluteFill>
    </SceneShell>
  );
};
