// GENERATED — do not edit.
// Source: .design-sync/previews/PrevNext.tsx
// Regenerate with `npm run variants -w @its/glowup-playground`.
import React from "react";
import { View, type ViewStyle } from "react-native";
import type { Variant } from "../types";
import { PrevNext, Typography } from "@its/glowup-ui";

const box: ViewStyle = { width: 360 };

/** A label between two arrows. */
export const Default = () => (
  <View style={box}>
    <PrevNext label="November 2026" onPrevious={() => {}} onNext={() => {}} />
  </View>
);

/** `nextDisabled` stops one side alone: here, no day after the last one. */
export const OneSideDisabled = () => (
  <View style={box}>
    <PrevNext
      label="Thu 4 Dec"
      size="small"
      onPrevious={() => {}}
      onNext={() => {}}
      nextDisabled
    />
  </View>
);

/** `fullWidth` puts the arrows at the edges and centres the label. */
export const FullWidth = () => (
  <View style={box}>
    <PrevNext
      label="1 Dec - 7 Dec"
      labelVariant="titleLarge"
      fullWidth
      onPrevious={() => {}}
      onNext={() => {}}
    />
  </View>
);

/** Any other node is drawn as given: here a label in `primary`. */
export const CustomLabel = () => (
  <View style={box}>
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
  </View>
);

export const variants: Variant[] = [
  {
    name: "Default",
    title: "Default",
    description: "A label between two arrows.",
    render: Default,
  },
  {
    name: "OneSideDisabled",
    title: "One side disabled",
    description:
      "`nextDisabled` stops one side alone: here, no day after the last one.",
    render: OneSideDisabled,
  },
  {
    name: "FullWidth",
    title: "Full width",
    description:
      "`fullWidth` puts the arrows at the edges and centres the label.",
    render: FullWidth,
  },
  {
    name: "CustomLabel",
    title: "Custom label",
    description: "Any other node is drawn as given: here a label in `primary`.",
    render: CustomLabel,
  },
];
