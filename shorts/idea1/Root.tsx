// IDEA 1 · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { Idea1 } from "./Idea1";
import { FPS, FRAMES, HEIGHT, WIDTH } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="Idea1" component={Idea1} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: true }} />
    {/* without captions, for checkers/flaw_scan.py: a caption changes on every word and every change counts as a pop */}
    <Composition id="Idea1NoCaptions" component={Idea1} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: false }} />
    <Composition id="Idea1Skeleton" component={Idea1} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: true, captions: false }} />
  </>
);
