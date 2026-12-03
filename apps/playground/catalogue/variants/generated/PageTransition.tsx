// GENERATED — do not edit.
// Source: .design-sync/previews/PageTransition.tsx
// Regenerate with `npm run variants -w @its/glowup-playground`.
import React from "react";
import type { Variant } from "../types";
import { Box, PageTransition, Typography } from "@its/glowup-ui";

export const Resting = () => (
  <Box height={96} width={320} background="surfaceContainerLow" radius="medium">
    <PageTransition transitionKey="/customers">
      <Box padding={16}>
        <Typography variant="titleMedium">Customers</Typography>
        <Typography variant="bodySmall" color="onSurfaceVariant">
          The content settles in place when the key changes.
        </Typography>
      </Box>
    </PageTransition>
  </Box>
);

export const variants: Variant[] = [
  {
    name: "Resting",
    title: "Resting",
    render: Resting,
  },
];
