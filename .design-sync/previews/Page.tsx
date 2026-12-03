import React from "react";
import { ListItem, Page, PageHeader, Typography } from "@its/glowup-ui";

const frame: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  width: 360,
  height: 240,
  overflow: "hidden",
};

export const Padded = () => (
  <div style={frame}>
    <Page>
      <PageHeader title="Settings" />
      <Typography variant="bodyMedium">
        The page fills its frame on the background colour.
      </Typography>
    </Page>
  </div>
);

export const MaxWidth = () => (
  <div style={{ ...frame, width: 480 }}>
    <Page maxWidth={320}>
      <PageHeader title="Settings" />
      <Typography variant="bodyMedium">
        The content is centred and stops at 320.
      </Typography>
    </Page>
  </div>
);

export const Scrolling = () => (
  <div style={frame}>
    <Page scroll>
      <PageHeader title="Customers" />
      {["Mara Quinn", "Theo Alvarez", "Priya Nair", "Jonas Weber"].map(
        (name) => (
          <ListItem key={name} icon="account-outline" primaryText={name} />
        ),
      )}
    </Page>
  </div>
);
