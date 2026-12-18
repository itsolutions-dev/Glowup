// The library's prop tables (`glowup/docgen.json`, copied from the playground's generated file by `npm run gen:props`), as the export and
// the import read them: which props a component has, and their defaults.

import docgen from "../glowup/docgen.json";

export interface PropDoc {
  name: string;
  /** The type as written (`"filled" | "tonal"`, `() => void`). */
  type?: string;
  /** The default as source text (`"\"filled\""`, `"1"`), when there is one. */
  default?: string;
}

const COMPONENTS = (
  docgen as unknown as { components: Record<string, { props: PropDoc[] }> }
).components;

/** The component's props, or undefined for a type the library does not export (TabbedPanel). */
export const componentProps = (type: string): PropDoc[] | undefined =>
  COMPONENTS[type]?.props;
