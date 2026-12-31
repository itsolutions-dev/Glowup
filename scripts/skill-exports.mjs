// Resolves the public exports of @its/glowup-ui from packages/ui/src/index.ts,
// following `export * from` and `export { ... } from` one level into the source files.
import fs from "node:fs";
import path from "node:path";

const EXTENSIONS = [".ts", ".tsx", "/index.ts", "/index.tsx"];

const resolveModule = (fromFile, specifier) => {
  const base = path.resolve(path.dirname(fromFile), specifier);
  for (const ext of EXTENSIONS) {
    if (fs.existsSync(base + ext)) return base + ext;
  }
  throw new Error(`Cannot resolve "${specifier}" from ${fromFile}`);
};

const stripComments = (source) =>
  source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

/** Names a module exports itself (not its default), split into values and types. */
const ownExports = (file, seen = new Set()) => {
  if (seen.has(file)) return { values: new Set(), types: new Set() };
  seen.add(file);
  const source = stripComments(fs.readFileSync(file, "utf8"));
  const values = new Set();
  const types = new Set();

  for (const m of source.matchAll(
    /^export\s+(?:declare\s+)?(?:async\s+)?(const|let|var|function\*?|class|enum)\s+([A-Za-z_$][\w$]*)/gm,
  )) {
    values.add(m[2]);
  }
  for (const m of source.matchAll(
    /^export\s+(?:declare\s+)?(type|interface)\s+([A-Za-z_$][\w$]*)/gm,
  )) {
    types.add(m[2]);
  }
  // export { a, b as c, type D } [from "..."]
  for (const m of source.matchAll(
    /^export\s+(type\s+)?\{([^}]*)\}(?:\s*from\s*["']([^"']+)["'])?/gm,
  )) {
    const allTypes = Boolean(m[1]);
    for (const raw of m[2].split(",")) {
      const item = raw.trim();
      if (!item) continue;
      const isType = allTypes || item.startsWith("type ");
      const name = item
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/)
        .pop()
        .trim();
      if (name === "default") continue;
      (isType ? types : values).add(name);
    }
  }
  for (const m of source.matchAll(/^export\s+\*\s+from\s*["']([^"']+)["']/gm)) {
    const nested = ownExports(resolveModule(file, m[1]), seen);
    nested.values.forEach((n) => values.add(n));
    nested.types.forEach((n) => types.add(n));
  }
  return { values, types };
};

export const readExports = (indexFile) => {
  const { values, types } = ownExports(indexFile);
  return { values: [...values].sort(), types: [...types].sort() };
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const { values, types } = readExports(process.argv[2]);
  console.log(`VALUES (${values.length}):\n${values.join(" ")}\n`);
  console.log(`TYPES (${types.length}):\n${types.join(" ")}`);
}
