// KIT · PRODUCTION · CAPTIONS. Word-by-word captions driven by the voice's word timings, not by hand-typed arrays.
// One line on screen at a time, the word being said highlighted. Always on (references/sound_and_subtitles.md).
//
//   <Captions lines={LINES} />
//
// Pass `captions={false}` to the short before running `checkers/flaw_scan.py`: a caption changes on every word and
// every change would be counted as a pop.

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { lineAt, type Line } from "./words";

export interface CaptionStyle {
  /** distance from the bottom of the 1920-high frame, in px */
  bottom?: number;
  size?: number;
  font?: string;
  color?: string;
  /** colour of the word being said */
  active?: string;
  stroke?: string;
  strokeWidth?: number;
  maxWidth?: number;
  uppercase?: boolean;
}

export const CAPTION_DEFAULT: Required<CaptionStyle> = {
  bottom: 520,
  size: 76,
  font: "Arial Black, Arial, sans-serif",
  color: "#ffffff",
  active: "#ffd23a",
  stroke: "#1a1010",
  strokeWidth: 10,
  maxWidth: 900,
  uppercase: true,
};

export const Captions: React.FC<{ lines: Line[]; style?: CaptionStyle }> = ({ lines, style }) => {
  const F = useCurrentFrame();
  const S = { ...CAPTION_DEFAULT, ...style };
  const line = lineAt(lines, F);
  if (!line) return null;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: S.bottom, pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: S.maxWidth,
          textAlign: "center",
          fontFamily: S.font,
          fontSize: S.size,
          lineHeight: 1.15,
          fontWeight: 900,
          textTransform: S.uppercase ? "uppercase" : "none",
        }}
      >
        {line.words.map((w, i) => {
          const on = F >= w.f0 && F < w.f1 + 2;
          const shown = F >= w.f0;
          return (
            <span
              key={i}
              style={{
                color: on ? S.active : S.color,
                opacity: shown ? 1 : 0,
                WebkitTextStroke: `${S.strokeWidth}px ${S.stroke}`,
                paintOrder: "stroke",
                marginRight: 22,
                display: "inline-block",
                transform: `scale(${on ? 1.08 : 1})`,
              }}
            >
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
