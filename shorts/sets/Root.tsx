// SETS · the gallery composition.
import React from "react";
import { Composition } from "remotion";
import { Short } from "../../kit/production/Short";
import { SPEC } from "./spec";
import { FPS, FRAMES, HEIGHT, WIDTH } from "./layout";
import { SPEC_CHARIOT, SPEC_CHARIOT_WHITE } from "./chariot";

const Sets: React.FC = () => <Short spec={SPEC} captions={false} />;
const Chariot: React.FC = () => <Short spec={SPEC_CHARIOT} captions={false} />;
const ChariotWhite: React.FC = () => <Short spec={SPEC_CHARIOT_WHITE} captions={false} />;
export const Root: React.FC = () => (
  <>
    <Composition id="Sets" component={Sets} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* Krishna and Arjuna on the chariot: draft designs for review (cast/gita.ts) */}
    <Composition id="Chariot" component={Chariot} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="ChariotWhite" component={ChariotWhite} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
