import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MousePointer2, Info } from "lucide-react";
import { Stage } from "../components/Backdrops";
import { LogoMark } from "../components/Brand";
import { Laptop } from "../components/Devices";
import { SceneShell } from "../components/SceneShell";
import { pop, prog, settle } from "../components/anim";
import { C, FONT_BODY, FONT_DISPLAY } from "../theme";
import { wordAt } from "../timing";

const ID = "s09-staff";

const PHONES = [
  { x: 210, y: 250 },
  { x: 210, y: 470 },
  { x: 210, y: 690 },
];
const HUB = { x: 720, y: 520 };
const DASH = { x: 1020, y: 520 };

const MiniPhone: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <div
    style={{
      position: "absolute",
      left: x - 55,
      top: y - 95,
      width: 110,
      height: 190,
      borderRadius: 22,
      background: "#0B1622",
      padding: 7,
      boxSizing: "border-box",
      transform: `scale(${s})`,
      boxShadow: "0 20px 40px rgba(0,0,0,0.4), inset 0 0 0 2px #2B3C50",
    }}
  >
    <div style={{ width: "100%", height: "100%", background: "#F2F4F7", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ height: 40, background: C.navy }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, padding: 8 }}>
        {[C.greenTint, C.warnTint, C.infoTint, C.greenTint].map((t, i) => (
          <div key={i} style={{ height: 36, borderRadius: 7, background: t }} />
        ))}
      </div>
    </div>
  </div>
);

const ROWS = [
  { name: "Barangay Clearance", who: "Resident · Senior citizen", prio: "High", color: "#C2410C", bg: "#FFE4D5" },
  { name: "Streetlight report", who: "Guest · Unverified", prio: "Medium", color: "#8A6100", bg: C.warnTint },
  { name: "Court reservation", who: "Resident", prio: "Normal", color: "#1B3F7A", bg: C.infoTint },
  { name: "Certificate of Residency", who: "Resident", prio: "Normal", color: "#1B3F7A", bg: C.infoTint },
];

export const S09Staff: React.FC = () => {
  const f = useCurrentFrame();
  const tFlows = wordAt(ID, "flows", 0, 20);
  const tDash = wordAt(ID, "dashboard", 0, 50);
  const tSuggest = wordAt(ID, "suggests", 0, 80);
  const tWhy = wordAt(ID, "why", 0, 120);
  const tPeople = wordAt(ID, "people", 0, 150);
  const tCall = wordAt(ID, "call", 0, 190);

  const draw = prog(f, tFlows - 16, tFlows + 10);
  const lap = settle(f, tDash - 10, 20);
  const confirmed = f >= tCall - 2;

  // cursor path toward the Confirm button
  const cur = prog(f, tPeople - 4, tCall - 4);
  const curX = interpolate(cur, [0, 1], [1560, 1704]);
  const curY = interpolate(cur, [0, 1], [880, 350]);
  const press = f >= tCall - 4 && f < tCall + 2 ? 0.85 : 1;

  return (
    <SceneShell id={ID}>
      <Stage glowX={45} glowY={50} />
      <AbsoluteFill style={{ left: 150, top: 70 }}>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 64, color: C.white, letterSpacing: -1.5, opacity: settle(f, 0) }}>
          For staff: <span style={{ color: C.gold }}>one live dashboard</span>
        </div>
      </AbsoluteFill>
      {/* connection lines */}
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        {PHONES.map((p, i) => {
          const d = `M ${p.x + 60} ${p.y} C ${p.x + 260} ${p.y}, ${HUB.x - 220} ${HUB.y}, ${HUB.x - 90} ${HUB.y}`;
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={C.navyLine} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
              <path d={d} fill="none" stroke={C.gold} strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="0.06 0.14" strokeDashoffset={-f / 40} opacity={draw} />
            </g>
          );
        })}
        <path d={`M ${HUB.x + 90} ${HUB.y} L ${DASH.x} ${DASH.y}`} fill="none" stroke={C.navyLine} strokeWidth={6} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} />
        <path d={`M ${HUB.x + 90} ${HUB.y} L ${DASH.x} ${DASH.y}`} fill="none" stroke={C.gold} strokeWidth={6} pathLength={1} strokeDasharray="0.12 0.16" strokeDashoffset={-f / 30} opacity={draw} />
      </svg>
      {PHONES.map((p, i) => (
        <MiniPhone key={i} x={p.x} y={p.y} s={pop(f, 2 + i * 4)} />
      ))}
      <div
        style={{
          position: "absolute",
          left: HUB.x - 90,
          top: HUB.y - 90,
          transform: `scale(${pop(f, tFlows - 18, 10)})`,
          boxShadow: `0 0 ${60 + Math.sin(f / 8) * 20}px rgba(47,191,133,0.55)`,
          borderRadius: 46,
        }}
      >
        <LogoMark size={180} bg={C.green} />
      </div>
      {/* laptop dashboard */}
      <div style={{ position: "absolute", left: DASH.x, top: 230, opacity: lap, transform: `translateX(${(1 - lap) * 80}px)` }}>
        <Laptop width={780}>
          <div style={{ display: "flex", height: "100%", fontFamily: FONT_BODY }}>
            <div style={{ width: 150, background: C.navy, padding: 16, boxSizing: "border-box" }}>
              <LogoMark size={40} bg="#1E4670" />
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} style={{ height: 12, borderRadius: 6, background: i === 1 ? C.gold : "#2B4C6F", marginTop: i === 0 ? 30 : 18, width: i === 1 ? "90%" : "75%" }} />
              ))}
            </div>
            <div style={{ flex: 1, padding: 20 }}>
              <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 24, color: C.navy, display: "flex", alignItems: "center", gap: 10 }}>
                Requests queue
                <span style={{ fontSize: 13, fontWeight: 600, color: C.green, background: C.greenTint, padding: "3px 10px", borderRadius: 99 }}>● Live</span>
              </div>
              {ROWS.map((r, i) => {
                const rowIn = settle(f, tDash - 6 + i * 4, 14);
                const prioIn = pop(f, tSuggest + i * 3);
                const first = i === 0;
                return (
                  <div
                    key={r.name}
                    style={{
                      marginTop: 12,
                      background: C.white,
                      borderRadius: 12,
                      padding: "11px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      border: first && f >= tWhy - 4 ? `2px solid ${C.gold}` : "1px solid #E1E6ED",
                      opacity: rowIn,
                      transform: `translateY(${(1 - rowIn) * 16}px)`,
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 16, color: C.ink }}>{r.name}</div>
                      <div style={{ fontSize: 13, color: C.muted }}>{r.who}</div>
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: r.color, background: r.bg, padding: "4px 10px", borderRadius: 99, transform: `scale(${prioIn})` }}>
                      {r.prio}
                    </span>
                    {first ? (
                      <span
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: C.white,
                          background: confirmed ? C.green : C.navy,
                          padding: "6px 12px",
                          borderRadius: 8,
                          transform: `scale(${press})`,
                        }}
                      >
                        {confirmed ? "✓ Confirmed" : "Confirm"}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </Laptop>
      </div>
      {/* "why" explanation */}
      <div
        style={{
          position: "absolute",
          left: 1130,
          top: 92,
          transform: `scale(${pop(f, tWhy - 6)})`,
          transformOrigin: "bottom left",
          background: C.white,
          borderRadius: 22,
          padding: "18px 24px",
          width: 560,
          boxShadow: "0 24px 50px rgba(0,0,0,0.45)",
          fontFamily: FONT_BODY,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 26, color: C.navy }}>
          <Info size={28} color={C.navy} /> Why high priority?
        </div>
        <div style={{ fontSize: 22, color: C.ink, marginTop: 8, lineHeight: 1.4 }}>Senior citizen · Waiting 2 days · Needed for work</div>
      </div>
      <div style={{ position: "absolute", left: 150, bottom: 190, fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 50, color: C.white, opacity: settle(f, tPeople - 4) }}>
        AI suggests. <span style={{ color: C.gold }}>People decide.</span>
      </div>
      {f >= tPeople - 6 ? (
        <div style={{ position: "absolute", left: curX, top: curY, transform: `scale(${press})` }}>
          <MousePointer2 size={52} color="#fff" fill={C.navy} strokeWidth={2} />
        </div>
      ) : null}
    </SceneShell>
  );
};
