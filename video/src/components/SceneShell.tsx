import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import script from "../script.json";
import { getScene, LEAD } from "../timing";
import { Captions } from "./Captions";

/** Wraps a scene: visuals, its voiceover line and its captions. */
export const SceneShell: React.FC<{ id: string; children: React.ReactNode; bg?: string }> = ({ id, children, bg }) => {
  const vo = getScene(id);
  const text = (script as { id: string; text: string }[]).find((s) => s.id === id)?.text ?? "";
  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      {children}
      <Audio src={staticFile(vo.file)} from={LEAD} />
      <Captions words={vo.words} script={text} />
    </AbsoluteFill>
  );
};
