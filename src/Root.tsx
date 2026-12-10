import React from "react";
import { Composition, Still } from "remotion";
import { Video } from "./Video";
import { TOTAL_FRAMES } from "./story/shots";
import { FPS, H, W } from "./engine/consts";

export const Root: React.FC = () => (
  <>
    <Composition id="Video" component={Video} durationInFrames={TOTAL_FRAMES} fps={FPS} width={W} height={H} />
    <Still id="Frame" component={Video} width={W} height={H} />
  </>
);
