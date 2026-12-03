// GENERATED — do not edit.
// Source: .design-sync/previews/Page.tsx
// Regenerate with `npm run variants -w @its/glowup-playground`.
import React from "react";
import { View, type ViewStyle } from "react-native";
import type { Variant } from "../types";
import { ListItem, Page, PageHeader, Typography } from "@its/glowup-ui";

const frame: ViewStyle = {
  flexDirection: "column",
  width: "100%",
  maxWidth: 360,
  height: 240,
  overflow: "hidden",
};

export const Padded = () => (
  <View style={frame}>
    <Page>
      <PageHeader title="Settings" />
      <Typography variant="bodyMedium">
        The page fills its frame on the background colour.
      </Typography>
    </Page>
  </View>
);

export const Scrolling = () => (
  <View style={frame}>
    <Page scroll>
      <PageHeader title="Customers" />
      {["Mara Quinn", "Theo Alvarez", "Priya Nair", "Jonas Weber"].map(
        (name) => (
          <ListItem key={name} icon="account-outline" primaryText={name} />
        ),
      )}
    </Page>
  </View>
);

export const variants: Variant[] = [
  {
    name: "Padded",
    title: "Padded",
    render: Padded,
  },
  {
    name: "Scrolling",
    title: "Scrolling",
    render: Scrolling,
  },
];
