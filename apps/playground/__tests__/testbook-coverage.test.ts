import { readFileSync } from "node:fs";
import { join } from "node:path";

// Every component of the library has a card in the testbook (the manual phone
// tests), so a new component cannot ship without saying how it is tried on a
// device. The list is the generated inventory (`npm run inventory`); a card's
// title names one component or several, separated by " · ".
// ponytail: library components only; the device pages, charts and hooks are
// checked by eye, add them here if one ever ships without a card.
const DOCS = join(__dirname, "../../../docs");

const headings = (file: string) =>
  [...readFileSync(join(DOCS, file), "utf8").matchAll(/^### (.+)$/gm)].map(
    (match) => match[1],
  );

test("every component in the inventory has a card in the testbook", () => {
  const components = headings("component-inventory.md").map(
    (title) => title.split(" ")[0],
  );
  const cards = new Set(
    headings("device-testing/testbook.md").flatMap((title) =>
      title.split("·").map((name) => name.trim()),
    ),
  );

  expect(components.length).toBeGreaterThan(100);
  expect(components.filter((name) => !cards.has(name))).toEqual([]);
});

test("every step ID in the testbook is used once", () => {
  const ids = [
    ...readFileSync(join(DOCS, "device-testing/testbook.md"), "utf8").matchAll(
      /^\| ([A-Z]{2,3}-\d{2}) /gm,
    ),
  ].map((match) => match[1]);
  const seen = new Set<string>();
  const twice = ids.filter((id) => seen.size === seen.add(id).size);

  expect(ids.length).toBeGreaterThan(0);
  expect(twice).toEqual([]);
});
