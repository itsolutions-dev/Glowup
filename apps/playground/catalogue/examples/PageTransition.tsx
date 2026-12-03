import { useState } from "react";
import {
  Button,
  Card,
  HStack,
  PageTransition,
  Stat,
  Typography,
  VStack,
  type PageTransitionProps,
} from "@its/glowup-ui";

const props: Partial<PageTransitionProps> = {
  transitionKey: "/customers",
};

const PAGES = [
  { id: "customers", title: "Customers", label: "Active", value: "1,284" },
  { id: "practices", title: "Practices", label: "Open", value: "312" },
  { id: "campaigns", title: "Campaigns", label: "Running", value: "7" },
];

export default function PageTransitionExample() {
  const [pageId, setPageId] = useState(PAGES[0].id);
  const page = PAGES.find((p) => p.id === pageId) ?? PAGES[0];

  return (
    <VStack spacing="m">
      <HStack spacing="s" wrap>
        {PAGES.map((p) => (
          <Button
            key={p.id}
            variant={p.id === pageId ? "filled" : "outlined"}
            onClick={() => setPageId(p.id)}
          >
            {p.title}
          </Button>
        ))}
      </HStack>
      <Card variant="outlined">
        <PageTransition transitionKey={`${props.transitionKey}/${page.id}`}>
          <VStack spacing="s">
            <Typography variant="titleMedium">{page.title}</Typography>
            <Stat label={page.label} value={page.value} />
          </VStack>
        </PageTransition>
      </Card>
    </VStack>
  );
}
