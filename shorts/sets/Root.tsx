// SETS · the gallery composition.
import React from "react";
import { Composition } from "remotion";
import { Short } from "../../kit/production/Short";
import { SPEC } from "./spec";
import { FPS, FRAMES, HEIGHT, WIDTH } from "./layout";
import { SPEC_CHARIOT } from "./chariot";
import { SPEC_HOME, HOME_FRAMES } from "./home";
import { SPEC_EXPRESSIONS, SPEC_FACE_TURN, EXPR_FRAMES, TURN_FRAMES } from "./expressions";
import { SPEC_NEWCAST, SPEC_NEWFACES, SPEC_LINEUP, SPEC_GROVE, CAST_FRAMES, NEWFACES_FRAMES, LINEUP_FRAMES, GROVE_FRAMES } from "./newcast";

const Sets: React.FC = () => <Short spec={SPEC} captions={false} />;
const Home: React.FC = () => <Short spec={SPEC_HOME} captions={false} />;
const Chariot: React.FC = () => <Short spec={SPEC_CHARIOT} captions={false} />;
const Expressions: React.FC = () => <Short spec={SPEC_EXPRESSIONS} captions={false} />;
const FaceTurn: React.FC = () => <Short spec={SPEC_FACE_TURN} captions={false} />;
const NewCast: React.FC = () => <Short spec={SPEC_NEWCAST} captions={false} />;
const NewFaces: React.FC = () => <Short spec={SPEC_NEWFACES} captions={false} />;
const LineUp: React.FC = () => <Short spec={SPEC_LINEUP} captions={false} />;
const Grove: React.FC = () => <Short spec={SPEC_GROVE} captions={false} />;
export const Root: React.FC = () => (
  <>
    <Composition id="Sets" component={Sets} durationInFrames={FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* the home/kitchen set, for the family hooks */}
    <Composition id="Home" component={Home} durationInFrames={HOME_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* Krishna and Arjuna on the chariot: draft designs for review (cast/gita.ts) */}
    <Composition id="Chariot" component={Chariot} durationInFrames={120} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* their expressions, one held per 30 f, and Krishna turning from calm to rage and back */}
    <Composition id="Expressions" component={Expressions} durationInFrames={EXPR_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="FaceTurn" component={FaceTurn} durationInFrames={TURN_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* Narada and Hanuman: draft designs for review (cast/gita.ts) */}
    <Composition id="NewCast" component={NewCast} durationInFrames={CAST_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="NewFaces" component={NewFaces} durationInFrames={NEWFACES_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="LineUp" component={LineUp} durationInFrames={LINEUP_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Grove" component={Grove} durationInFrames={GROVE_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
  </>
);
