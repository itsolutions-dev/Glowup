import { useState } from "react";
import {
  Box,
  Divider,
  PrevNext,
  Typography,
  VStack,
  type PrevNextProps,
} from "@its/glowup-ui";

const props: Partial<PrevNextProps> = {
  fullWidth: true,
};

// Closed deals by month, invented. The last one is the current month.
const MONTHS = [
  { name: "July 2026", deals: 14, revenue: "€ 48,200" },
  { name: "August 2026", deals: 9, revenue: "€ 31,750" },
  { name: "September 2026", deals: 17, revenue: "€ 56,900" },
  { name: "October 2026", deals: 21, revenue: "€ 71,300" },
  { name: "November 2026", deals: 12, revenue: "€ 40,100" },
];

export default function PrevNextExample() {
  const [index, setIndex] = useState(MONTHS.length - 1);
  const month = MONTHS[index];
  return (
    <Box
      background="surface"
      radius="large"
      borderWidth={1}
      borderColor="outlineVariant"
      padding={16}
      width="100%"
      style={{ maxWidth: 400, alignSelf: "center" }}
    >
      <VStack spacing="s">
        <PrevNext
          {...props}
          label={month.name}
          onPrevious={() => setIndex(index - 1)}
          onNext={() => setIndex(index + 1)}
          previousDisabled={index === 0}
          nextDisabled={index === MONTHS.length - 1}
        />
        <Divider />
        <Typography variant="bodyMedium">
          {`${month.deals} deals closed`}
        </Typography>
        <Typography variant="titleLarge">{month.revenue}</Typography>
      </VStack>
    </Box>
  );
}
