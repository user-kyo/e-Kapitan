import React from "react";
import { CalendarDays, CircleAlert, FileText, Printer, Search, Bell, Home, ListChecks, User, Check } from "lucide-react";
import { C, FONT_BODY, FONT_DISPLAY } from "../theme";
import { LogoMark } from "./Brand";

/**
 * Simplified recreations of eKapitan screens, styled from the app's design system.
 * Drawn instead of screenshotted so no real resident data or barangay name appears.
 * Sized for a phone screen ~390 px wide.
 */

const Header: React.FC<{ title?: string }> = ({ title }) => (
  <div style={{ background: C.navy, padding: "54px 22px 22px", color: C.white }}>
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <LogoMark size={34} bg="#1E4670" />
      <span style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 20 }}>eKapitan</span>
      <Bell size={22} style={{ marginLeft: "auto", opacity: 0.85 }} />
    </div>
    {title ? <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 24, marginTop: 18 }}>{title}</div> : null}
  </div>
);

const NavBar: React.FC<{ active?: number }> = ({ active = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      bottom: 0,
      height: 74,
      background: C.white,
      borderTop: "1px solid #E1E6ED",
      display: "flex",
      justifyContent: "space-around",
      alignItems: "center",
    }}
  >
    {[Home, ListChecks, Search, User].map((I, i) => (
      <I key={i} size={26} color={i === active ? C.navy : "#8A93A0"} strokeWidth={i === active ? 2.6 : 2} />
    ))}
  </div>
);

export const Tile: React.FC<{ icon: React.ReactNode; label: string; tint: string; scale?: number; highlight?: boolean }> = ({
  icon,
  label,
  tint,
  scale = 1,
  highlight,
}) => (
  <div
    style={{
      background: C.white,
      border: highlight ? `3px solid ${C.gold}` : "1px solid #E1E6ED",
      borderRadius: 18,
      padding: 16,
      height: 128,
      boxSizing: "border-box",
      transform: `scale(${scale})`,
      opacity: Math.min(1, scale * 1.5),
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      boxShadow: highlight ? "0 10px 24px rgba(242,184,75,0.35)" : "0 2px 6px rgba(18,48,79,0.06)",
    }}
  >
    <div style={{ width: 46, height: 46, borderRadius: 14, background: tint, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
    <div style={{ fontFamily: FONT_BODY, fontWeight: 600, fontSize: 17, color: C.ink, lineHeight: 1.2 }}>{label}</div>
  </div>
);

export const SERVICES = [
  { key: "docs", label: "Request documents", tint: C.greenTint, icon: <FileText size={26} color={C.green} /> },
  { key: "report", label: "Report a concern", tint: C.warnTint, icon: <CircleAlert size={26} color="#9A6B00" /> },
  { key: "court", label: "Reserve the court", tint: C.infoTint, icon: <CalendarDays size={26} color="#1B3F7A" /> },
  { key: "print", label: "Free printing", tint: C.greenTint, icon: <Printer size={26} color={C.green} /> },
];

export const HomeScreen: React.FC<{ tileScales?: number[]; highlight?: number }> = ({ tileScales = [1, 1, 1, 1], highlight = -1 }) => (
  <div style={{ position: "absolute", inset: 0, background: "#F2F4F7", fontFamily: FONT_BODY }}>
    <Header />
    <div style={{ padding: "22px 20px 0" }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 25, color: C.navy, lineHeight: 1.2 }}>
        Your barangay,
        <br />a tap away.
      </div>
      <div style={{ fontSize: 15, color: C.muted, marginTop: 6 }}>What do you need today?</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginTop: 18 }}>
        {SERVICES.map((s, i) => (
          <Tile key={s.key} icon={s.icon} label={s.label} tint={s.tint} scale={tileScales[i]} highlight={highlight === i} />
        ))}
      </div>
    </div>
    <NavBar />
  </div>
);

const Field: React.FC<{ label: string; value: string; active?: boolean }> = ({ label, value, active }) => (
  <div style={{ marginBottom: 14 }}>
    <div style={{ fontSize: 14, fontWeight: 600, color: C.ink, marginBottom: 6 }}>{label}</div>
    <div
      style={{
        border: `2px solid ${active ? C.navy : "#C7CED8"}`,
        borderRadius: 12,
        padding: "12px 14px",
        fontSize: 16,
        color: C.ink,
        background: C.white,
      }}
    >
      {value}
    </div>
  </div>
);

export const ServiceScreen: React.FC<{ kind: string }> = ({ kind }) => {
  const content: Record<string, { title: string; fields: [string, string][]; cta: string }> = {
    docs: { title: "Request a document", fields: [["Document", "Barangay Clearance"], ["Purpose", "Employment"], ["Pickup", "Barangay hall"]], cta: "Submit request" },
    report: { title: "Report a concern", fields: [["Type", "Streetlight not working"], ["Where", "Purok 3, near the chapel"], ["Details", "Dark since last week"]], cta: "Send report" },
    court: { title: "Reserve the court", fields: [["Date", "Saturday, 4:00 PM"], ["Duration", "2 hours"], ["Activity", "Basketball"]], cta: "Book the court" },
    print: { title: "Send a print job", fields: [["File", "school-requirements.pdf"], ["Copies", "2"], ["Color", "Black and white"]], cta: "Send to print" },
  };
  const c = content[kind] ?? content.docs;
  return (
    <div style={{ position: "absolute", inset: 0, background: "#F2F4F7", fontFamily: FONT_BODY }}>
      <Header title={c.title} />
      <div style={{ padding: 20 }}>
        {c.fields.map(([l, v], i) => (
          <Field key={l} label={l} value={v} active={i === 0} />
        ))}
        <div
          style={{
            marginTop: 10,
            background: C.navy,
            color: C.white,
            borderRadius: 14,
            padding: "15px 0",
            textAlign: "center",
            fontWeight: 700,
            fontSize: 17,
          }}
        >
          {c.cta}
        </div>
      </div>
      <NavBar active={1} />
    </div>
  );
};

/** Chat with Ka-Barangay AI. `shown` counts visible messages; `typed` 0..1 types the latest user message. */
export const ChatScreen: React.FC<{ messages: { from: "me" | "ai"; text: string }[]; shown: number; typed: number; typing: boolean }> = ({
  messages,
  shown,
  typed,
  typing,
}) => (
  <div style={{ position: "absolute", inset: 0, background: "#F2F4F7", fontFamily: FONT_BODY }}>
    <div style={{ background: C.navy, padding: "54px 22px 18px", color: C.white, display: "flex", alignItems: "center", gap: 12 }}>
      <div style={{ width: 42, height: 42, borderRadius: "50%", background: C.green, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_DISPLAY, fontWeight: 700 }}>
        AI
      </div>
      <div>
        <div style={{ fontFamily: FONT_DISPLAY, fontWeight: 700, fontSize: 19 }}>Ka-Barangay AI</div>
        <div style={{ fontSize: 13, opacity: 0.75 }}>Answers from your barangay's info</div>
      </div>
    </div>
    <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 12 }}>
      {messages.slice(0, shown).map((m, i) => {
        const isLast = i === shown - 1;
        const text = isLast && m.from === "me" ? m.text.slice(0, Math.ceil(m.text.length * typed)) : m.text;
        return (
          <div
            key={i}
            style={{
              alignSelf: m.from === "me" ? "flex-end" : "flex-start",
              maxWidth: "82%",
              background: m.from === "me" ? C.navy : C.white,
              color: m.from === "me" ? C.white : C.ink,
              border: m.from === "me" ? "none" : "1px solid #E1E6ED",
              borderRadius: m.from === "me" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              padding: "12px 15px",
              fontSize: 16,
              lineHeight: 1.4,
            }}
          >
            {text}
          </div>
        );
      })}
      {typing ? (
        <div style={{ alignSelf: "flex-start", background: C.white, border: "1px solid #E1E6ED", borderRadius: 18, padding: "14px 18px", display: "flex", gap: 6 }}>
          {[0, 1, 2].map((d) => (
            <span key={d} style={{ width: 9, height: 9, borderRadius: "50%", background: "#8A93A0" }} />
          ))}
        </div>
      ) : null}
    </div>
  </div>
);

export const CheckBadge: React.FC<{ size: number; bg?: string }> = ({ size, bg = C.green }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <Check size={size * 0.6} color="#fff" strokeWidth={3.2} />
  </div>
);
