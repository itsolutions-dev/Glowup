// A text field that keeps what was typed while it is refused.

import React, { useState } from "react";
import { Input, InputArea } from "@its/glowup-ui";

/**
 * A field that keeps what was typed while it is refused: `commit` applies the
 * text and returns why it could not, or null. A new value from outside (an
 * undo, another node) replaces the text.
 */
export const DraftField = ({
  label,
  value,
  commit,
  area = false,
  onLeave = false,
}: {
  label: string;
  value: string;
  commit: (text: string) => string | null;
  area?: boolean;
  /**
   * Commit when the field is left (or Enter is pressed), not on every
   * keystroke: a position typed digit by digit would otherwise place the node
   * at every number on the way ("1", then "10") and push others for nothing.
   */
  onLeave?: boolean;
}) => {
  const [text, setText] = useState(value);
  const [problem, setProblem] = useState<string | null>(null);
  // A new value from outside replaces the text (React's "adjusting state
  // when a prop changes": during the render, not in an effect).
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setText(value);
    setProblem(null);
  }
  const onChange = (next: string) => {
    setText(next);
    setProblem(onLeave ? null : commit(next));
  };
  const leave = () => {
    const why = commit(text);
    setProblem(why);
    // Applied, or nothing to apply: the field shows the stored value again
    // (a changed one arrives as a new value and replaces it anyway).
    if (!why) setText(value);
  };
  return area ? (
    <InputArea
      label={label}
      value={text}
      onChange={onChange}
      error={problem ?? undefined}
      minRows={3}
    />
  ) : (
    <Input
      label={label}
      value={text}
      onChange={onChange}
      error={problem ?? undefined}
      {...(onLeave
        ? { onBlur: leave, inputProps: { onSubmitEditing: leave } }
        : {})}
    />
  );
};
