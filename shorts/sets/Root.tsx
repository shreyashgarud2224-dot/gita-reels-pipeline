// SETS · the gallery composition.
import React from "react";
import { Composition } from "remotion";
import { Short } from "../../kit/production/Short";
import { SPEC } from "./spec";
import { FPS, FRAMES, HEIGHT, WIDTH } from "./layout";

const Sets: React.FC = () => <Short spec={SPEC} captions={false} />;
export const Root: React.FC = () => (
  <Composition id="Sets" component={Sets} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
);
