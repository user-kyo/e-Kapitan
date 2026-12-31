import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { CircleAlert, UserRound } from "lucide-react";
import { CheckBadge } from "../components/AppScreens";
import { Stage } from "../components/Backdrops";
import { LogoMark } from "../components/Brand";
import { Chip } from "../components/Pill";
import { SceneShell } from "../components/SceneShell";
import { pop, prog, settle } from "../components/anim";
import { C, FONT_BODY, FONT_DISPLAY } from "../theme";
import { wordAt } from "../timing";

const ID = "s08-guest";

const QR: React.FC<{ size: number }> = ({ size }) => {
  const n = 21;
  const cell = size / n;
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const finderOn = (x: number, y: number) => {
    const fx = x >= n - 7 ? x - (n - 7) : x;
    const fy = y >= n - 7 ? y - (n - 7) : y;
    return fx === 0 || fx === 6 || fy === 0 || fy === 6 || (fx >= 2 && fx <= 4 && fy >= 2 && fy <= 4);
  };
  const cells = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const on = finder(x, y) ? finderOn(x, y) : random(`qr${x}-${y}`) > 0.52;
      if (on) cells.push(<rect key={`${x}-${y}`} x={x * cell} y={y * cell} width={cell + 0.5} height={cell + 0.5} fill={C.ink} />);
    }
  }
  return (
    <svg width={size} height={size}>
      <rect width={size} height={size} fill="#fff" />
      {cells}
    </svg>
  );
};

export const S08Guest: React.FC = () => {
  const f = useCurrentFrame();
  const tGuest = wordAt(ID, "guests", 0, 10);
  const tReport = wordAt(ID, "report", 0, 30);
  const tPrinted = wordAt(ID, "printed", 0, 70);
  const tScan = wordAt(ID, "scan", 0, 110);

  const left = settle(f, tGuest - 6, 18);
  const right = settle(f, tPrinted - 8, 18);
  const sweep = prog(f, tPrinted + 4, tScan + 2);
  const verified = f >= tScan + 4;

  return (
    <SceneShell id={ID}>
      <Stage glowX={50} glowY={45} glow="rgba(242,184,75,0.16)" />
      {/* guests */}
      <AbsoluteFill style={{ left: 150, top: 180, width: 760 }}>
        <div style={{ opacity: left, transform: `translateY(${(1 - left) * 40}px)` }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 800, fontSize: 92, color: C.white, letterSpacing: -2, lineHeight: 1.08 }}>
            No account?
            <br />
            <span style={{ color: C.gold }}>No problem.</span>
          </div>
          <div
            style={{
              marginTop: 50,
              background: "#11294A",
              border: `2px solid ${C.navyLine}`,
              borderRadius: 34,
              padding: 40,
              width: 640,
              boxShadow: "0 30px 70px rgba(0,0,0,0.4)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div style={{ width: 80, height: 80, borderRadius: "50%", background: "#2D5FA8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <UserRound size={44} color="#fff" />
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 42, color: C.white }}>Guest</div>
            </div>
            <div
              style={{
                marginTop: 30,
                display: "flex",
                alignItems: "center",
                gap: 18,
                background: "#0D2240",
                borderRadius: 22,
                padding: "22px 26px",
                transform: `scale(${pop(f, tReport - 2)})`,
                transformOrigin: "left center",
              }}
            >
              <CircleAlert size={44} color={C.gold} />
              <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 34, color: C.white }}>Report a concern</div>
            </div>
            <div style={{ marginTop: 26, transform: `scale(${pop(f, tReport + 14)})`, transformOrigin: "left center" }}>
              <Chip text="Sent to the barangay" />
            </div>
          </div>
        </div>
      </AbsoluteFill>
      {/* verify */}
      <div
        style={{
          position: "absolute",
          left: 1100,
          top: 130,
          opacity: right,
          transform: `translateY(${(1 - right) * 60}px) rotate(3deg)`,
        }}
      >
        <div
          style={{
            width: 620,
            height: 800,
            background: C.paperWhite,
            borderRadius: 10,
            padding: 50,
            boxSizing: "border-box",
            boxShadow: "0 40px 80px rgba(0,0,0,0.5)",
            fontFamily: "Georgia, serif",
            color: C.ink,
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <LogoMark size={64} />
            <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 30, color: C.navy }}>BARANGAY CLEARANCE</div>
          </div>
          {[88, 70, 92, 60, 80].map((w, i) => (
            <div key={i} style={{ height: 8, width: `${w}%`, background: "#D9D3C2", borderRadius: 4, marginTop: i === 0 ? 50 : 26 }} />
          ))}
          <div style={{ position: "absolute", right: 50, bottom: 50 }}>
            <QR size={230} />
            {/* scan line */}
            {sweep > 0 && !verified ? (
              <div
                style={{
                  position: "absolute",
                  left: -14,
                  right: -14,
                  top: interpolate(sweep, [0, 0.5, 1], [0, 230, 0]),
                  height: 6,
                  background: C.greenBright,
                  boxShadow: `0 0 24px 8px ${C.greenBright}`,
                }}
              />
            ) : null}
            {sweep > 0 ? (
              <div style={{ position: "absolute", inset: -22, border: `5px solid ${verified ? C.greenBright : C.gold}`, borderRadius: 20 }} />
            ) : null}
          </div>
        </div>
        <div style={{ position: "absolute", left: -170, top: 470, transform: `scale(${pop(f, tScan + 4)})` }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              background: C.white,
              borderRadius: 26,
              padding: "20px 30px",
              boxShadow: "0 24px 50px rgba(0,0,0,0.4)",
              fontFamily: FONT_DISPLAY,
              fontWeight: 700,
              fontSize: 38,
              color: C.green,
            }}
          >
            <CheckBadge size={58} />
            Record verified
          </div>
        </div>
      </div>
    </SceneShell>
  );
};
