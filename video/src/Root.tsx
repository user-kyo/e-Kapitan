import React from "react";
import { Composition, Folder } from "remotion";
import { Promo, SCENES, totalFrames } from "./Promo";
import { sceneFrames } from "./timing";
import { FPS, HEIGHT, WIDTH } from "./theme";

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="EKapitanPromo"
      component={Promo}
      width={WIDTH}
      height={HEIGHT}
      fps={FPS}
      durationInFrames={totalFrames()}
      defaultProps={{ music: null as string | null, musicVolume: 0.18 }}
    />
    <Folder name="Scenes">
      {SCENES.map((s) => (
        <Composition key={s.id} id={s.id} component={s.C} width={WIDTH} height={HEIGHT} fps={FPS} durationInFrames={sceneFrames(s.id)} />
      ))}
    </Folder>
  </>
);
