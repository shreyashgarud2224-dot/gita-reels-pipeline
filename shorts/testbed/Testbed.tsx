// TESTBED · the composition. All of the work is in the kit: this file only hands <Short> the spec.
import React from "react";
import { Short } from "../../kit/production/Short";
import { SPEC } from "./spec";

export type TestbedProps = { skeleton?: boolean; captions?: boolean };

export const Testbed: React.FC<TestbedProps> = ({ skeleton, captions = true }) => (
  <Short spec={SPEC} skeleton={skeleton} captions={captions} />
);
