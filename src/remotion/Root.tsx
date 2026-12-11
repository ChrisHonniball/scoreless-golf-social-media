import React from "react";
import { Composition } from "remotion";

import { ScorelessPromo, type ScorelessPromoProps } from "./ScorelessPromo";
import { ScorelessSimPromo, type ScorelessSimPromoProps } from "./ScorelessSimPromo";
import { ScorelessVectorPromo, type ScorelessVectorPromoProps } from "./ScorelessVectorPromo";
import { ScorelessWinMeterPromo, type ScorelessWinMeterPromoProps } from "./ScorelessWinMeterPromo";

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
          const hookFrames = 52;
          const outroFrames = 75;
          const plateFrames = Math.ceil(props.plateDurationSec * 30);
          return {
            durationInFrames: hookFrames + plateFrames + outroFrames,
            fps: 30,
            width: 1080,
            height: 1920,
          };
        }}
      />
      <Composition
        id="ScorelessSimPromo"
        component={ScorelessSimPromo}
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
            variant: "works-in-sim",
          } satisfies ScorelessSimPromoProps
        }
        calculateMetadata={({ props }) => {
          const outroFrames = 75;
          const plateFrames = Math.ceil(props.plateDurationSec * 30);
          return {
            durationInFrames: plateFrames + outroFrames,
            fps: 30,
            width: 1080,
            height: 1920,
          };
        }}
      />
      <Composition
        id="ScorelessVectorPromo"
        component={ScorelessVectorPromo}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1920}
        defaultProps={
          {
            plateFile: "plate.mp4",
            plateDurationSec: 12,
            events: [],
            variant: "works-in-sim",
          } satisfies ScorelessVectorPromoProps
        }
        calculateMetadata={({ props }) => {
          const outroFrames = 75;
          const plateFrames = Math.ceil(props.plateDurationSec * 30);
          return {
            durationInFrames: plateFrames + outroFrames,
            fps: 30,
            width: 1080,
            height: 1920,
          };
        }}
      />
      <Composition
        id="ScorelessWinMeterPromo"
        component={ScorelessWinMeterPromo}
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
            variant: "works-in-sim",
          } satisfies ScorelessWinMeterPromoProps
        }
        calculateMetadata={({ props }) => {
          const outroFrames = 75;
          const plateFrames = Math.ceil(props.plateDurationSec * 30);
          return {
            durationInFrames: plateFrames + outroFrames,
            fps: 30,
            width: 1080,
            height: 1920,
          };
        }}
      />
    </>
  );
};
