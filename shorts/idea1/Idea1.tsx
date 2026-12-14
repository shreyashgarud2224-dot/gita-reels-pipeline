// IDEA 1 · the composition. All of the work is in the kit: this file only hands <Short> the spec.
import React from "react";
import { Short } from "../../kit/production/Short";
import { SPEC } from "./spec";

export type Idea1Props = { skeleton?: boolean; captions?: boolean };

export const Idea1: React.FC<Idea1Props> = ({ skeleton, captions = true }) => (
  <Short spec={SPEC} skeleton={skeleton} captions={captions} />
);
