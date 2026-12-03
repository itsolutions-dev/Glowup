// GENERATED — do not edit.
// Source: .design-sync/previews/PageHeader.tsx
// Regenerate with `npm run variants -w @its/glowup-playground`.
import React from "react";
import { View, type ViewStyle } from "react-native";
import type { Variant } from "../types";
import {
  Avatar,
  Button,
  Chip,
  HStack,
  PageHeader,
  StatusBadge,
} from "@its/glowup-ui";

const frame: ViewStyle = { width: 480 };

export const Plain = () => (
  <View style={frame}>
    <PageHeader
      overline="Contacts"
      title="Customers"
      actions={<Button iconName="plus">New</Button>}
    />
  </View>
);

export const WithBack = () => (
  <View style={frame}>
    <PageHeader
      title="Practice 2049"
      status={<StatusBadge label="Open" type="info" />}
      onBack={() => {}}
    />
  </View>
);

export const WithToolbar = () => (
  <View style={frame}>
    <PageHeader
      title="Appointments"
      toolbar={
        <HStack spacing="s" wrap>
          <Chip label="Today" variant="tonal" selected onClick={() => {}} />
          <Chip label="This week" variant="outlined" onClick={() => {}} />
          <Chip label="Mine" variant="outlined" onClick={() => {}} />
        </HStack>
      }
    />
  </View>
);

export const Hero = () => (
  <View style={frame}>
    <PageHeader
      hero
      overline="Customer"
      title="Mario Rossi"
      avatar={<Avatar name="Mario Rossi" />}
      status={<StatusBadge label="Active" type="success" />}
      onBack={() => {}}
      actions={<Button variant="tonal">Edit</Button>}
    />
  </View>
);

export const Narrow = () => (
  <View style={{ width: "100%", maxWidth: 320 }}>
    <PageHeader
      overline="Customer"
      title="mario.rossi@example.com"
      onBack={() => {}}
      actions={
        <>
          <Button variant="outlined" iconName="phone-outline">
            Call
          </Button>
          <Button variant="outlined" iconName="email-outline">
            Write
          </Button>
          <Button variant="tonal" iconName="pencil-outline">
            Edit
          </Button>
        </>
      }
    />
  </View>
);

export const variants: Variant[] = [
  {
    name: "Plain",
    title: "Plain",
    render: Plain,
  },
  {
    name: "WithBack",
    title: "With back",
    render: WithBack,
  },
  {
    name: "WithToolbar",
    title: "With toolbar",
    render: WithToolbar,
  },
  {
    name: "Hero",
    title: "Hero",
    render: Hero,
  },
  {
    name: "Narrow",
    title: "Narrow",
    render: Narrow,
  },
];
