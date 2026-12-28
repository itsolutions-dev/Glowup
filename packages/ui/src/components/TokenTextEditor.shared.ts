import type { CSSProperties } from "react";
import type { ViewStyle } from "react-native";

/** A variable the text can hold: `key` is what the stored text carries, `label` what is drawn. */
export interface TextToken {
  /** `Entity.Key`, written `{Entity.Key}` in the text. */
  key: string;
  label: string;
}

export interface TokenTextEditorProps {
  /** Plain text with `{Entity.Key}` placeholders where a variable goes. */
  value: string;
  onChange: (value: string) => void;
  /** The variables the text can hold, for their labels; an unknown key is drawn as it is. */
  tokens: TextToken[];
  label?: string;
  placeholder?: string;
  /** The accessible name of each variable's remove button, before its label. */
  removeLabel?: string;
  /** The editor's height, in px. It scrolls inside. Defaults to 160. */
  height?: number;
  disabled?: boolean;
  /**
   * How a variable is drawn: `"tonal"` is a small tag in the primary
   * container (the default); `"chip"` is a grey pill with a round cross, as
   * a mail editor draws its fields, 110 px wide at least. Web only.
   */
  pillLook?: "tonal" | "chip";
  /** Web: CSS applied to the text box over its own (padding, border, a line height of `1.6`). */
  inputStyle?: CSSProperties;
  style?: ViewStyle;
  testID?: string;
}

/** What a ref to the editor offers. */
export interface TokenTextEditorHandle {
  /** Puts `{key}` at the cursor (or the end, before the editor was ever used), replacing the selection. */
  insert: (key: string) => void;
  focus: () => void;
}

/** One run of the text: plain, or a variable. */
export type TokenSegment =
  { kind: "text"; text: string } | { kind: "token"; key: string };

const PLACEHOLDER = /\{([^{}\s]+)\}/g;

/** The text cut into plain runs and variables, in order. */
export const splitTokens = (value: string): TokenSegment[] => {
  const segments: TokenSegment[] = [];
  let from = 0;
  for (const match of value.matchAll(PLACEHOLDER)) {
    if (match.index > from)
      segments.push({ kind: "text", text: value.slice(from, match.index) });
    segments.push({ kind: "token", key: match[1] });
    from = match.index + match[0].length;
  }
  if (from < value.length)
    segments.push({ kind: "text", text: value.slice(from) });
  return segments;
};

/**
 * How many characters the message really has: the placeholders do not count,
 * since each is replaced by a value of its own length when it is sent.
 */
export const countCharacters = (value: string): number =>
  value.replace(PLACEHOLDER, "").length;
