import React from "react";
import { interpolate, random, useCurrentFrame } from "remotion";
import { C } from "../theme";

/** Sunrise sky: navy at the top, gold near the horizon. `rise` 0→1 lifts the sun. */
export const Sky: React.FC<{ rise?: number }> = ({ rise = 1 }) => {
  const frame = useCurrentFrame();
  const sunY = interpolate(rise, [0, 1], [1220, 900]);
  const stars = new Array(40).fill(0).map((_, i) => ({
    x: random(`sx${i}`) * 1920,
    y: random(`sy${i}`) * 560,
    r: 1.2 + random(`sr${i}`) * 2.4,
    p: random(`sp${i}`) * Math.PI * 2,
  }));
  return (
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, #071728 0%, #12304F 38%, #6E5A6B 68%, #E89A4E 88%, #F2B84B 100%)" }}>
      <div
        style={{
          position: "absolute",
          left: 960 - 420,
          top: sunY - 420,
          width: 840,
          height: 840,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(255,227,163,0.95) 0%, rgba(255,214,140,0.55) 28%, rgba(242,184,75,0.0) 62%)",
        }}
      />
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.25 + 0.6 * (0.5 + 0.5 * Math.sin(frame / 9 + s.p))} />
        ))}
      </svg>
    </div>
  );
};

/** Rising glow particles over any backdrop. */
export const Particles: React.FC<{ count?: number; color?: string }> = ({ count = 34, color = C.goldSoft }) => {
  const frame = useCurrentFrame();
  return (
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0 }}>
      {new Array(count).fill(0).map((_, i) => {
        const x = random(`px${i}`) * 1920 + Math.sin(frame / 30 + i) * 20;
        const speed = 0.6 + random(`pv${i}`) * 1.4;
        const y = 1100 - ((random(`py${i}`) * 1200 + frame * speed * 2) % 1200);
        const r = 2 + random(`pr${i}`) * 4;
        return <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={0.18 + random(`po${i}`) * 0.45} />;
      })}
    </svg>
  );
};

/** Soft cloud bank along the bottom; `drift` shifts it sideways. */
export const Clouds: React.FC<{ y?: number; drift?: number; opacity?: number }> = ({ y = 820, drift = 0, opacity = 1 }) => {
  const puffs = [
    [80, 120, 260], [360, 60, 300], [700, 110, 280], [1000, 50, 340], [1340, 100, 300], [1680, 70, 320], [1960, 120, 260],
    [200, 200, 300], [560, 210, 320], [920, 190, 360], [1300, 210, 320], [1700, 200, 340],
  ];
  return (
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity }}>
      <g transform={`translate(${drift} ${y})`}>
        {puffs.map(([x, dy, r], i) => (
          <ellipse key={i} cx={x} cy={dy + 80} rx={r} ry={r * 0.42} fill="#FFFFFF" opacity={i < 7 ? 0.82 : 0.96} />
        ))}
        <rect x={-200} y={240} width={2400} height={400} fill="#FFFFFF" />
      </g>
    </svg>
  );
};

/** Dark product stage with a soft spotlight and faint grid. */
export const Stage: React.FC<{ glowX?: number; glowY?: number; glow?: string }> = ({ glowX = 50, glowY = 45, glow = "rgba(27,122,87,0.28)" }) => (
  <div style={{ position: "absolute", inset: 0, background: C.navyStage }}>
    <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at ${glowX}% ${glowY}%, ${glow} 0%, rgba(18,48,79,0.35) 35%, rgba(10,28,47,0) 70%)` }} />
    <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, opacity: 0.07 }}>
      {new Array(25).fill(0).map((_, i) => (
        <line key={`v${i}`} x1={i * 80} y1={0} x2={i * 80} y2={1080} stroke="#C9D6E6" strokeWidth={1} />
      ))}
      {new Array(14).fill(0).map((_, i) => (
        <line key={`h${i}`} x1={0} y1={i * 80} x2={1920} y2={i * 80} stroke="#C9D6E6" strokeWidth={1} />
      ))}
    </svg>
  </div>
);
