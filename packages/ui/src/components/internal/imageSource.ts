/**
 * What a picture is loaded from, to tell a new source from the same one built
 * again (`{ uri }` inline): `""` when there is nothing to load.
 */
export const imageSourceKey = (source: unknown): string => {
  if (typeof source === "number") return `asset:${source}`;
  // A bundler for the web may hand an asset over as its address.
  if (typeof source === "string") return source;
  if (Array.isArray(source))
    return source.map(imageSourceKey).filter(Boolean).join("|");
  return (source as { uri?: string } | null | undefined)?.uri ?? "";
};
