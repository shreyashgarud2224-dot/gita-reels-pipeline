// IDEA 5 · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { Idea5 } from "./Idea5";
import { FPS, FRAMES, HEIGHT, WIDTH } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="Idea5" component={Idea5} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: true }} />
    {/* without captions, for checkers/flaw_scan.py: a caption changes on every word and every change counts as a pop */}
    <Composition id="Idea5NoCaptions" component={Idea5} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: false }} />
    <Composition id="Idea5Skeleton" component={Idea5} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: true, captions: false }} />
  </>
);
