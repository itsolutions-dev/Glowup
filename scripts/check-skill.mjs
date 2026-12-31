#!/usr/bin/env node
// Checks the glowup skill (plugins/glowup) against the library it describes.
//
//   npm run check:skill
//
// 1. From each Markdown file of the skill it takes every PascalCase identifier
//    written in backticks (inline code), plus the JSX tag names of the fenced
//    examples, and looks each one up among the exports of
//    packages/ui/src/index.ts (values and types). A dotted name such as
//    `Card.Title` also needs the member to be assigned in the source.
// 2. The "Full index" of references/components.md, which is plain text, has to
//    name exactly the components the library exports: none missing, none extra.
// 3. A name that is not exported must be in skill-exceptions.json with a reason
//    (optionally limited to some `files`), or the check fails. An exception
//    nothing uses fails too, so the list cannot go stale.
//
// It also warns, without failing, when the version the skill says it describes
// is not the one in packages/ui/package.json.
//
// Not checked: props, default values and token values.
//
// Options: --skill <plugin folder>, --library <repository root>,
//          --exceptions <json file>. No dependency.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readExports } from "./skill-exports.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 && args[at + 1] ? path.resolve(args[at + 1]) : fallback;
};

const libraryDir = option("library", path.resolve(here, ".."));
const skillDir = option("skill", path.join(libraryDir, "plugins/glowup"));
const exceptionsFile = option(
  "exceptions",
  path.join(here, "skill-exceptions.json"),
);

const sourceDir = path.join(libraryDir, "packages/ui/src");
const indexFile = path.join(sourceDir, "index.ts");
const { values, types } = readExports(indexFile);
const exported = new Set([...values, ...types]);

const walk = (dir, keep) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full, keep);
    return keep(full) ? [full] : [];
  });

// `Card.Title`, `Portal.Host`: the member has to be assigned on the component in the source.
// Either `Portal.Host = PortalHost` or `const Card = Object.assign(CardBase, { Title, ... })`.
const librarySource = walk(sourceDir, (file) => /\.tsx?$/.test(file))
  .map((file) => fs.readFileSync(file, "utf8"))
  .join("\n")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^\s*\/\/.*$/gm, "");
const hasMember = (owner, member) => {
  if (new RegExp(`\\b${owner}\\.${member}\\s*=[^=]`).test(librarySource)) {
    return true;
  }
  const assigned = librarySource.match(
    new RegExp(
      `\\bconst\\s+${owner}\\s*=\\s*Object\\.assign\\([^,]+,\\s*\\{([^}]*)\\}`,
    ),
  );
  return Boolean(
    assigned &&
    new RegExp(`(^|[\\s,{])${member}\\s*[:,}]|(^|[\\s,{])${member}\\s*$`).test(
      assigned[1],
    ),
  );
};

const PASCAL = /^[A-Z][A-Za-z0-9]+$/;
const IDENTIFIER = /[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*/g;

/** The names one piece of inline code cites: `Card`, `Card.Title`, not `theme.colors`. */
const namesInCode = (code) => {
  // Not identifiers: what is inside quotes ("Done", "Select an option"), a hex colour
  // (#D0BCFF), the prose of a code comment (// No Glowup primitive for ...).
  const bare = code
    .replace(/"[^"]*"|'[^']*'/g, " ")
    .replace(/#[0-9A-Fa-f]{3,8}\b/g, " ")
    .replace(/\/\/.*$/, " ");
  const found = [];
  for (const [token] of bare.matchAll(IDENTIFIER)) {
    const [owner, member] = token.split(".");
    if (!PASCAL.test(owner)) continue;
    found.push(member && PASCAL.test(member) ? `${owner}.${member}` : owner);
  }
  return found;
};

/** JSX tags of a fenced example: `<ListItem`, `</Card>`, `<Card.Title`. */
const namesInExample = (line) =>
  [...line.matchAll(/<\/?([A-Z][A-Za-z0-9]*(?:\.[A-Z][A-Za-z0-9]*)?)/g)].map(
    (match) => match[1],
  );

const citations = []; // { name, file, line }
const files = walk(skillDir, (file) => file.endsWith(".md")).sort();

for (const file of files) {
  // Always with "/", as in skill-exceptions.json: on Windows path.relative gives "\\".
  const relative = path.relative(skillDir, file).split(path.sep).join("/");
  let fenced = false;
  fs.readFileSync(file, "utf8")
    .split("\n")
    .forEach((text, index) => {
      if (/^\s*```/.test(text)) {
        fenced = !fenced;
        return;
      }
      const names = fenced
        ? namesInExample(text)
        : [...text.matchAll(/`([^`]+)`/g)].flatMap((match) =>
            namesInCode(match[1]),
          );
      for (const name of names) {
        citations.push({ name, file: relative, line: index + 1 });
      }
    });
}

const exceptions = JSON.parse(fs.readFileSync(exceptionsFile, "utf8"));
const usedExceptions = new Set();
const exceptionFor = (name, file) =>
  exceptions.find(
    (entry) =>
      entry.name === name && (!entry.files || entry.files.includes(file)),
  );

const isExported = (name) => {
  const [owner, member] = name.split(".");
  if (!exported.has(owner)) return false;
  return member ? hasMember(owner, member) : true;
};

const unexplained = new Map(); // name -> ["file:line"]
const checked = new Set();
for (const { name, file, line } of citations) {
  checked.add(name);
  if (isExported(name)) continue;
  const exception = exceptionFor(name, file);
  if (exception) {
    usedExceptions.add(exception);
    continue;
  }
  if (!unexplained.has(name)) unexplained.set(name, []);
  unexplained.get(name).push(`${file}:${line}`);
}

// The component index of components.md is plain text, not inline code: every name in it has
// to be exported, and every exported component has to be in it.
const indexPath = "skills/glowup/references/components.md";
const indexText = (() => {
  const file = path.join(skillDir, indexPath);
  if (!fs.existsSync(file)) return "";
  const body = fs.readFileSync(file, "utf8");
  const start = body.indexOf("\n## Full index");
  if (start < 0) return "";
  const end = body.indexOf("\n## ", start + 1);
  return body.slice(start, end < 0 ? undefined : end);
})();
const indexNames = new Set(
  indexText
    .split("\n")
    .map((line) =>
      line.startsWith("**")
        ? line.replace(/\*\*[^*]*\*\*/, " ") // a family line, without its label
        : // the heading, or prose under the index: only its inline code counts
          [...line.matchAll(/`([^`]+)`/g)].map((match) => match[1]).join(" "),
    )
    .join("\n")
    .match(/\b[A-Z][A-Za-z0-9]+\b/g) ?? [],
);
const exportedComponents = values.filter((name) => PASCAL.test(name));
const notExportedInIndex = [...indexNames].filter(
  (name) => !exported.has(name),
);
const missingFromIndex = indexText
  ? exportedComponents.filter((name) => !indexNames.has(name))
  : [];

const stale = exceptions.filter((entry) => !usedExceptions.has(entry));
const missingReason = exceptions.filter((entry) => !entry.reason?.trim());

const exportedNames = [...checked].filter(isExported);
console.log(
  `Library exports: ${values.length} values, ${types.length} types (${path.relative(process.cwd(), indexFile)})`,
);
console.log(`Skill files read: ${files.length}`);
console.log(`Citations: ${citations.length} (${checked.size} distinct names)`);
console.log(`  exported by the library: ${exportedNames.length}`);
console.log(
  `  covered by an exception: ${[...checked].length - exportedNames.length - unexplained.size}`,
);
console.log(`  not explained: ${unexplained.size}`);

if (usedExceptions.size > 0) {
  console.log("\nExceptions in use:");
  for (const entry of exceptions.filter((e) => usedExceptions.has(e))) {
    const scope = entry.files ? ` [${entry.files.join(", ")}]` : "";
    console.log(`  ${entry.name}${scope} — ${entry.reason}`);
  }
}

// The skill says which version of the library it describes. A release that
// leaves it behind is worth a line here, not a failed build.
const libraryVersion = JSON.parse(
  fs.readFileSync(path.join(libraryDir, "packages/ui/package.json"), "utf8"),
).version;
const skillFile = path.join(skillDir, "skills/glowup/SKILL.md");
const describedVersion = fs.existsSync(skillFile)
  ? fs
      .readFileSync(skillFile, "utf8")
      .match(/Describes `@its\/glowup-ui` \*\*([^*]+)\*\*/)?.[1]
  : undefined;
if (describedVersion !== libraryVersion) {
  console.warn(
    `\nWarning: the skill describes @its/glowup-ui ${describedVersion ?? "(no version found)"}, the library is at ${libraryVersion}.`,
  );
}

let failed = false;
if (unexplained.size > 0) {
  failed = true;
  console.error("\nNames that are neither exported nor explained:");
  for (const [name, places] of [...unexplained].sort()) {
    console.error(`  ${name}: ${places.join(", ")}`);
  }
}
console.log(
  `Component index (${indexPath}): ${indexNames.size} names, ${exportedComponents.length} components exported`,
);
if (!indexText) {
  failed = true;
  console.error(`\nNo "## Full index" section in ${indexPath}`);
}
if (notExportedInIndex.length > 0) {
  failed = true;
  console.error(
    `\nIn the component index but not exported: ${notExportedInIndex.join(", ")}`,
  );
}
if (missingFromIndex.length > 0) {
  failed = true;
  console.error(
    `\nExported but missing from the component index: ${missingFromIndex.join(", ")}`,
  );
}
if (stale.length > 0) {
  failed = true;
  console.error("\nExceptions nothing uses (remove them):");
  for (const entry of stale) console.error(`  ${entry.name}`);
}
if (missingReason.length > 0) {
  failed = true;
  console.error("\nExceptions without a reason:");
  for (const entry of missingReason) console.error(`  ${entry.name}`);
}

console.log(
  failed ? "\nFAILED" : "\nOK: every cited name is exported or explained.",
);
process.exit(failed ? 1 : 0);
