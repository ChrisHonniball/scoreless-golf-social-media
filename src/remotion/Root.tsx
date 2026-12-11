import React from "react";
import { Composition } from "remotion";

import { ImagePost, type ImagePostProps } from "./ImagePost";
import { ScorelessFeedPromo, type ScorelessFeedPromoProps } from "./ScorelessFeedPromo";
import { ScorelessPromo, type ScorelessPromoProps } from "./ScorelessPromo";
import { ScorelessSimPromo, type ScorelessSimPromoProps } from "./ScorelessSimPromo";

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
        id="ScorelessFeedPromo"
        component={ScorelessFeedPromo}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1350}
        defaultProps={
          {
            plateFile: "plate.mp4",
            plateDurationSec: 12,
            plateWidth: 1179,
            plateHeight: 2556,
            events: [],
          } satisfies ScorelessFeedPromoProps
        }
        calculateMetadata={({ props }) => {
          const hookFrames = 52;
          const outroFrames = 75;
          const plateFrames = Math.ceil(props.plateDurationSec * 30);
          return {
            durationInFrames: hookFrames + plateFrames + outroFrames,
            fps: 30,
            width: 1080,
            height: 1350,
          };
        }}
      />
      <Composition
        id="ScorelessSimFeedPromo"
        component={ScorelessSimPromo}
        durationInFrames={450}
        fps={30}
        width={1080}
        height={1350}
        defaultProps={
          {
            plateFile: "plate.mp4",
            plateDurationSec: 12,
            plateWidth: 1179,
            plateHeight: 2556,
            events: [],
            variant: "works-in-sim",
            isFeed: true,
          } satisfies ScorelessSimPromoProps
        }
        calculateMetadata={({ props }) => {
          const outroFrames = 75;
          const plateFrames = Math.ceil(props.plateDurationSec * 30);
          return {
            durationInFrames: plateFrames + outroFrames,
            fps: 30,
            width: 1080,
            height: 1350,
          };
        }}
      />
      <Composition
        id="ImagePost"
        component={ImagePost}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1350}
        defaultProps={
          {
            screenshotFile: "screen.png",
            eyebrow: "ScorelessGolf",
            headline: "More than your score.",
            subline: "Capture your shining moments",
          } satisfies ImagePostProps
        }
      />
    </>
  );
};
