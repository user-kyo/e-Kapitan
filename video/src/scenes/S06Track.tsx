import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { FileText } from "lucide-react";
import { CheckBadge } from "../components/AppScreens";
import { Stage } from "../components/Backdrops";
import { LogoMark } from "../components/Brand";
import { SceneShell } from "../components/SceneShell";
import { pop, prog, settle } from "../components/anim";
import { C, FONT_BODY, FONT_DISPLAY } from "../theme";
import { wordAt } from "../timing";

const ID = "s06-track";

export const S06Track: React.FC = () => {
  const f = useCurrentFrame();
  const tNum = wordAt(ID, "tracking", 0, 20);
  const tNotified = wordAt(ID, "notified", 0, 80);
  const tReady = wordAt(ID, "ready", 0, 110);

  const cardIn = settle(f, 0, 20);
  const steps = ["Submitted", "Processing", "Ready for pickup"];
  const stepAt = [tNum - 6, tNum + 22, tReady - 4];
  const bar = interpolate(f, [stepAt[0], stepAt[1], stepAt[2]], [0, 0.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const digits = "EK-2026-0412";
  const shownDigits = Math.round(prog(f, tNum, tNum + 18) * digits.length);
  const toast = settle(f, tNotified - 4, 16);

  return (
    <SceneShell id={ID}>
      <Stage glowY={40} />
      {/* notification toast */}
      <div
        style={{
          position: "absolute",
          left: 960 - 430,
          top: interpolate(toast, [0, 1], [-200, 70]),
          width: 860,
          background: "rgba(255,255,255,0.97)",
          borderRadius: 30,
          padding: "24px 30px",
          display: "flex",
          gap: 22,
          alignItems: "center",
          boxShadow: "0 30px 60px rgba(0,0,0,0.4)",
          fontFamily: FONT_BODY,
        }}
      >
        <LogoMark size={70} />
        <div>
          <div style={{ fontSize: 24, color: C.muted, fontWeight: 600 }}>eKapitan · now</div>
          <div style={{ fontSize: 32, color: C.ink, fontWeight: 700 }}>Your Barangay Clearance is ready for pickup.</div>
        </div>
      </div>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", top: 60 }}>
        <div
          style={{
            width: 1240,
            background: "#11294A",
            border: `2px solid ${C.navyLine}`,
            borderRadius: 40,
            padding: "56px 70px 64px",
            boxShadow: "0 40px 90px rgba(0,0,0,0.45)",
            transform: `translateY(${(1 - cardIn) * 60}px) scale(${0.94 + 0.06 * cardIn})`,
            opacity: cardIn,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
            <div style={{ width: 96, height: 96, borderRadius: 26, background: C.green, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <FileText size={52} color="#fff" />
            </div>
            <div>
              <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 56, color: C.white }}>Barangay Clearance</div>
              <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 34, color: C.onNavy, marginTop: 4 }}>
                Tracking no.{" "}
                <span style={{ color: C.gold, fontFamily: "ui-monospace, Consolas, monospace", letterSpacing: 2 }}>{digits.slice(0, shownDigits)}</span>
              </div>
            </div>
          </div>
          <div style={{ position: "relative", marginTop: 70, height: 170 }}>
            <div style={{ position: "absolute", left: 50, right: 50, top: 42, height: 10, background: C.navyLine, borderRadius: 6 }} />
            <div style={{ position: "absolute", left: 50, top: 42, height: 10, width: `calc((100% - 100px) * ${bar})`, background: C.greenBright, borderRadius: 6 }} />
            {steps.map((s, i) => {
              const done = f >= stepAt[i];
              const p = pop(f, stepAt[i]);
              return (
                <div
                  key={s}
                  style={{
                    position: "absolute",
                    left: `calc(50px + (100% - 100px) * ${i / 2})`,
                    top: 0,
                    transform: "translateX(-50%)",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    width: 340,
                  }}
                >
                  <div style={{ position: "relative", width: 94, height: 94 }}>
                    <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "#11294A", border: `5px solid ${C.navyLine}` }} />
                    {done ? (
                      <div style={{ position: "absolute", inset: 0, transform: `scale(${p})` }}>
                        <CheckBadge size={94} bg={i === 2 ? C.greenBright : C.green} />
                      </div>
                    ) : null}
                  </div>
                  <div
                    style={{
                      fontFamily: FONT_DISPLAY,
                      fontWeight: 600,
                      fontSize: 36,
                      color: done ? C.white : "#6E86A3",
                      marginTop: 18,
                    }}
                  >
                    {s}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </SceneShell>
  );
};
