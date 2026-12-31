import { highlight, type CodeLanguage } from "../components/internal/highlight";

// A log line cut before its closing quote: every escaped quote in it started a
// string that scanned to the end, so 100 KB froze the screen for seconds.
const truncated = () => {
  const inner = JSON.stringify(
    JSON.stringify(
      Array.from({ length: 3000 }, (_, i) => ({ id: i, name: `user ${i}` })),
    ),
  );
  return `{"payload":${inner.slice(0, -1)}`;
};

describe("highlight on long input it cannot match", () => {
  it.each<[string, string, CodeLanguage]>([
    ["a truncated JSON string", truncated(), "json"],
    ["the same in tsx", truncated(), "tsx"],
    ["escaped backticks", "\\`".repeat(50000), "tsx"],
    ["escaped quotes in bash", '\\"'.repeat(50000), "bash"],
    ["one long name with $", "a$".repeat(50000), "ts"],
    ["comments never closed", "/*".repeat(50000), "tsx"],
    ["digits run into a letter", "1".repeat(100000) + "a", "json"],
    ["expansions never closed", "${".repeat(50000), "bash"],
  ])("takes %s in well under two seconds, losslessly", (_, code, language) => {
    const start = Date.now();
    const tokens = highlight(code, language);
    // Milliseconds now, 4 to 20 seconds before: the margin is for a slow CI.
    expect(Date.now() - start).toBeLessThan(2000);
    expect(tokens.map((token) => token.text).join("") === code).toBe(true);
  });

  it("still colours an escaped quote as part of its string", () => {
    expect(highlight('const s = "a \\" b"; // end')).toEqual([
      { text: "const", kind: "keyword" },
      { text: " s = " },
      { text: '"a \\" b"', kind: "string" },
      { text: "; " },
      { text: "// end", kind: "comment" },
    ]);
  });
});
