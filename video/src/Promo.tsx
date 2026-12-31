import React from "react";
import { TransitionSeries, linearTiming, springTiming, type TransitionPresentation } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { wipe } from "@remotion/transitions/wipe";
import { AbsoluteFill, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { S01Hook } from "./scenes/S01Hook";
import { S02Pain } from "./scenes/S02Pain";
import { S03Turn } from "./scenes/S03Turn";
import { S04Reveal } from "./scenes/S04Reveal";
import { S05Services } from "./scenes/S05Services";
import { S06Track } from "./scenes/S06Track";
import { S07AI } from "./scenes/S07AI";
import { S08Guest } from "./scenes/S08Guest";
import { S09Staff } from "./scenes/S09Staff";
import { S10Trust } from "./scenes/S10Trust";
import { S11End } from "./scenes/S11End";
import { sceneFrames, TRANSITION } from "./timing";

/**
 * Scene order and how each one hands over to the next.
 * `into` is the transition INTO that scene (null = hard cut).
 */
export const SCENES = [
  { id: "s01-hook", name: "1 Hook", C: S01Hook, into: null },
  { id: "s02-pain", name: "2 Pain", C: S02Pain, into: null },
  { id: "s03-turn", name: "3 Turn", C: S03Turn, into: null },
  { id: "s04-reveal", name: "4 Reveal", C: S04Reveal, into: "fade" },
  { id: "s05-services", name: "5 Services", C: S05Services, into: "wipe" },
  { id: "s06-track", name: "6 Track", C: S06Track, into: "slide" },
  { id: "s07-ai", name: "7 Ka-Barangay AI", C: S07AI, into: "slide" },
  { id: "s08-guest", name: "8 Guest + verify", C: S08Guest, into: "slide" },
  { id: "s09-staff", name: "9 Staff dashboard", C: S09Staff, into: "fade" },
  { id: "s10-trust", name: "10 Trust", C: S10Trust, into: "slide" },
  { id: "s11-end", name: "11 End card", C: S11End, into: "fade" },
] as const;

/** Extra frames given to a scene that is followed by a transition, so the overlap never eats its content. */
const durationOf = (i: number) => sceneFrames(SCENES[i].id, SCENES[i + 1]?.into ? TRANSITION : 0);

export const totalFrames = () =>
  SCENES.reduce((sum, s, i) => sum + durationOf(i) - (s.into ? TRANSITION : 0), 0);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const presentation = (kind: string): TransitionPresentation<any> => {
  if (kind === "wipe") return wipe({ direction: "from-left" });
  if (kind === "slide") return slide({ direction: "from-right" });
  return fade();
};

export type PromoProps = { music: string | null; musicVolume: number };

export const Promo: React.FC<PromoProps> = ({ music, musicVolume }) => (
  <AbsoluteFill style={{ background: "#0A1C2F" }}>
    <TransitionSeries>
      {SCENES.flatMap((s, i) => {
        const items: React.ReactNode[] = [];
        if (s.into) {
          items.push(
            <TransitionSeries.Transition
              key={`t${i}`}
              presentation={presentation(s.into)}
              timing={s.into === "fade" ? linearTiming({ durationInFrames: TRANSITION }) : springTiming({ config: { damping: 200 }, durationInFrames: TRANSITION })}
            />,
          );
        }
        items.push(
          <TransitionSeries.Sequence key={s.id} name={s.name} durationInFrames={durationOf(i)}>
            <s.C />
          </TransitionSeries.Sequence>,
        );
        return items;
      })}
    </TransitionSeries>
    {music ? <Audio src={staticFile(music)} volume={musicVolume} loop /> : null}
  </AbsoluteFill>
);
