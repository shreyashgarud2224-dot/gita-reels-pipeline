// TESTBED · the compositions Remotion can see.
import React from "react";
import { Composition } from "remotion";
import { Testbed } from "./Testbed";
import { FPS, FRAMES, HEIGHT, WIDTH } from "./layout";

export const Root: React.FC = () => (
  <>
    <Composition id="Testbed" component={Testbed} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: true }} />
    {/* without captions, for checkers/flaw_scan.py: a caption changes on every word and every change counts as a pop */}
    <Composition id="TestbedNoCaptions" component={Testbed} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: false, captions: false }} />
    {/* debug: the solved skeleton over the characters */}
    <Composition id="TestbedSkeleton" component={Testbed} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} defaultProps={{ skeleton: true, captions: false }} />
  </>
);
