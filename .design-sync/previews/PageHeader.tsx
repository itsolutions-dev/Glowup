import React from "react";
import {
  Avatar,
  Button,
  Chip,
  HStack,
  PageHeader,
  StatusBadge,
} from "@its/glowup-ui";

const frame: React.CSSProperties = { width: 480 };

export const Plain = () => (
  <div style={frame}>
    <PageHeader
      overline="Contacts"
      title="Customers"
      actions={<Button iconName="plus">New</Button>}
    />
  </div>
);

export const WithBack = () => (
  <div style={frame}>
    <PageHeader
      title="Practice 2049"
      status={<StatusBadge label="Open" type="info" />}
      onBack={() => {}}
    />
  </div>
);

export const WithToolbar = () => (
  <div style={frame}>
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
  </div>
);

export const Hero = () => (
  <div style={frame}>
    <PageHeader
      hero
      overline="Customer"
      title="Mario Rossi"
      avatar={<Avatar name="Mario Rossi" />}
      status={<StatusBadge label="Active" type="success" />}
      onBack={() => {}}
      actions={<Button variant="tonal">Edit</Button>}
    />
  </div>
);

export const Narrow = () => (
  <div style={{ width: 320 }}>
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
  </div>
);
