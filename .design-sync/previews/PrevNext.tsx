import React from "react";
import { PrevNext, Typography } from "@its/glowup-ui";

const box: React.CSSProperties = { width: 360 };

/** A label between two arrows. */
export const Default = () => (
  <div style={box}>
    <PrevNext label="November 2026" onPrevious={() => {}} onNext={() => {}} />
  </div>
);

/** `nextDisabled` stops one side alone: here, no day after the last one. */
export const OneSideDisabled = () => (
  <div style={box}>
    <PrevNext
      label="Thu 4 Dec"
      size="small"
      onPrevious={() => {}}
      onNext={() => {}}
      nextDisabled
    />
  </div>
);

/** `fullWidth` puts the arrows at the edges and centres the label. */
export const FullWidth = () => (
  <div style={box}>
    <PrevNext
      label="1 Dec - 7 Dec"
      labelVariant="titleLarge"
      fullWidth
      onPrevious={() => {}}
      onNext={() => {}}
    />
  </div>
);

/** Any other node is drawn as given: here a label in `primary`. */
export const CustomLabel = () => (
  <div style={box}>
    <PrevNext
      label={
        <Typography variant="labelLarge" color="primary">
          December
        </Typography>
      }
      size="small"
      onPrevious={() => {}}
      onNext={() => {}}
    />
  </div>
);
