import React from "react";
import { Composition } from "remotion";

import { ScorelessPromo, type ScorelessPromoProps } from "./ScorelessPromo";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ScorelessPromo"
      component={ScorelessPromo}
      durationInFrames={450}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={
        {
          plateFile: "plate.mp4",
          plateDurationSec: 12,
          plateWidth: 1179,
          plateHeight: 2556,
          events: [],
        } satisfies ScorelessPromoProps
      }
      calculateMetadata={({ props }) => {
        const hookFrames = 34;
        const outroFrames = 64;
        const plateFrames = Math.ceil(props.plateDurationSec * 30);
        return {
          durationInFrames: hookFrames + plateFrames + outroFrames,
          fps: 30,
          width: 1080,
          height: 1920,
        };
      }}
    />
  );
};
