import React, { useMemo } from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT_BODY, FPS } from "../theme";
import { LEAD, Word } from "../timing";

type Page = { words: Word[]; startMs: number; endMs: number };

/** Groups words into short caption pages: break on punctuation or after 6 words. */
const toPages = (words: Word[]): Page[] => {
  const pages: Page[] = [];
  let cur: Word[] = [];
  const flush = () => {
    if (cur.length) pages.push({ words: cur, startMs: cur[0].startMs, endMs: cur[cur.length - 1].endMs });
    cur = [];
  };
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    const punct = /[.,?!:;…]$/.test(w.text) || /\.\.\.$/.test(w.text);
    const gap = next ? next.startMs - w.endMs > 350 : false;
    if (cur.length >= 6 || punct || gap) flush();
  });
  flush();
  return pages;
};

/**
 * Bottom captions. The word being spoken turns gold.
 * Edge TTS word boundaries drop punctuation, so the script text is used to restore it.
 */
export const Captions: React.FC<{ words: Word[]; script: string; dark?: boolean }> = ({ words, script, dark = true }) => {
  const frame = useCurrentFrame();
  const ms = ((frame - LEAD) / FPS) * 1000;

  const withPunct = useMemo(() => {
    const tokens = script.split(/\s+/);
    let ti = 0;
    return words.map((w) => {
      const key = w.text.toLowerCase().replace(/[^a-z0-9]/g, "");
      for (let j = ti; j < Math.min(tokens.length, ti + 4); j++) {
        if (tokens[j].toLowerCase().replace(/[^a-z0-9]/g, "") === key) {
          ti = j + 1;
          return { ...w, text: tokens[j] };
        }
      }
      return w;
    });
  }, [words, script]);

  const pages = useMemo(() => toPages(withPunct), [withPunct]);
  const page = pages.find((p, i) => ms >= p.startMs - 80 && ms < (pages[i + 1]?.startMs ?? p.endMs + 600) - 80);
  if (!page) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 70,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONT_BODY,
          fontWeight: 600,
          fontSize: 46,
          lineHeight: 1.2,
          color: C.white,
          background: dark ? "rgba(8, 22, 38, 0.78)" : "rgba(12, 34, 56, 0.86)",
          padding: "14px 30px",
          borderRadius: 18,
          maxWidth: 1500,
          textAlign: "center",
          letterSpacing: -0.3,
        }}
      >
        {page.words.map((w, i) => {
          const active = ms >= w.startMs - 40 && ms < w.endMs + 60;
          return (
            <span key={i} style={{ color: active ? C.gold : C.white }}>
              {w.text}
              {i < page.words.length - 1 ? " " : ""}
            </span>
          );
        })}
      </div>
    </div>
  );
};
