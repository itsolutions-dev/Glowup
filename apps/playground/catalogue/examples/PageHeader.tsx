import { useState } from "react";
import {
  Avatar,
  Button,
  Chip,
  HStack,
  PageHeader,
  StatusBadge,
  type PageHeaderProps,
} from "@its/glowup-ui";

const props: Partial<PageHeaderProps> = {
  title: "Mario Rossi",
  overline: "Customer",
  backLabel: "Back",
  hero: true,
};

const TABS = ["Details", "Practices", "Appointments"];

export default function PageHeaderExample() {
  const [tab, setTab] = useState(TABS[0]);

  return (
    <PageHeader
      {...props}
      title={props.title ?? ""}
      avatar={<Avatar name={props.title} />}
      status={<StatusBadge label="Active" type="success" />}
      onBack={() => setTab(TABS[0])}
      actions={
        <>
          <Button variant="outlined" iconName="phone-outline">
            Call
          </Button>
          <Button variant="tonal" iconName="pencil-outline">
            Edit
          </Button>
        </>
      }
      toolbar={
        <HStack spacing="s" wrap>
          {TABS.map((label) => (
            <Chip
              key={label}
              label={label}
              variant={label === tab ? "tonal" : "outlined"}
              selected={label === tab}
              onClick={() => setTab(label)}
            />
          ))}
        </HStack>
      }
    />
  );
}
