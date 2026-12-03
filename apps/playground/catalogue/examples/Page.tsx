import {
  Box,
  Button,
  ListItem,
  Page,
  PageHeader,
  VStack,
  type PageProps,
} from "@its/glowup-ui";

const props: Partial<PageProps> = {
  scroll: true,
  padding: "m",
};

const CUSTOMERS = [
  ["Mara Quinn", "Turin"],
  ["Theo Alvarez", "Milan"],
  ["Priya Nair", "Bologna"],
  ["Jonas Weber", "Verona"],
  ["Lena Fischer", "Genoa"],
  ["Omar Haddad", "Florence"],
  ["Sofia Rossi", "Rome"],
  ["Kenji Mori", "Naples"],
] as const;

export default function PageExample() {
  return (
    <Box
      radius="large"
      borderWidth={1}
      borderColor="outlineVariant"
      height={420}
      width="100%"
      style={{ maxWidth: 480, alignSelf: "center", overflow: "hidden" }}
    >
      <Page {...props}>
        <PageHeader
          overline="Contacts"
          title="Customers"
          actions={<Button iconName="plus">New</Button>}
        />
        <VStack spacing="xs">
          {CUSTOMERS.map(([name, city]) => (
            <ListItem
              key={name}
              icon="account-outline"
              primaryText={name}
              secondaryText={city}
            />
          ))}
        </VStack>
      </Page>
    </Box>
  );
}
