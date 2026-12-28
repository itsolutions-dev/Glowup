import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
} from "react";
import { StyleSheet, View } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Typography from "./Typography";
import {
  splitTokens,
  type TokenTextEditorHandle,
  type TokenTextEditorProps,
} from "./TokenTextEditor.shared";

/** The text as stored: plain runs, `<br>` as a new line, a variable as `{key}`. */
const readText = (host: Node): string => {
  let out = "";
  host.childNodes.forEach((node) => {
    if (node.nodeType === 3)
      out += (node.nodeValue ?? "").replace(/\u00a0/g, " ");
    else if (node.nodeType === 1) {
      const element = node as HTMLElement;
      if (element.dataset.token) out += `{${element.dataset.token}}`;
      else if (element.tagName === "BR") out += "\n";
      else {
        // A browser that wraps a line in a block when Enter is pressed.
        if (out && element.tagName === "DIV") out += "\n";
        out += readText(element);
      }
    }
  });
  return out;
};

/**
 * Makes the host editable as plain text where the browser knows it, and as
 * rich text where it does not (a browser throws on the value it lacks).
 */
const makeEditable = (element: HTMLElement, disabled: boolean) => {
  if (disabled) {
    element.contentEditable = "false";
    return;
  }
  try {
    element.contentEditable = "plaintext-only";
  } catch {
    element.contentEditable = "true";
  }
  if (element.contentEditable !== "plaintext-only")
    element.contentEditable = "true";
};

/**
 * The text of the web editor: a `contenteditable` that holds plain text and one
 * non-editable pill per variable, built by hand so React never reconciles the
 * nodes the browser is editing.
 */
const TokenTextEditor = forwardRef<TokenTextEditorHandle, TokenTextEditorProps>(
  (
    {
      value,
      onChange,
      tokens,
      label,
      placeholder,
      removeLabel,
      height = 160,
      disabled = false,
      pillLook = "tonal",
      inputStyle,
      style,
      testID,
    }: TokenTextEditorProps,
    ref,
  ) => {
    const { theme } = useTheme();
    const styles = useMemo(() => makeStyles(theme), [theme]);
    const host = useRef<HTMLDivElement>(null);
    const drawn = useRef<{ value: string; signature: string } | null>(null);
    const range = useRef<Range | null>(null);
    // Set by a redraw, until the user puts the cursor somewhere: the browser's
    // «cursor at the start of the host» that follows it is not a place to remember.
    const redrawn = useRef(false);
    const onChangeRef = useRef(onChange);
    onChangeRef.current = onChange;
    // Compared by content: a caller passing the list inline must not redraw the text on every key.
    const signature = tokens
      .map((token) => `${token.key}\u0000${token.label}`)
      .join("\u0001");
    const labelOf = useMemo(
      () => new Map(tokens.map((token) => [token.key, token.label])),
      [tokens],
    );

    const pill = (key: string) => {
      const element = document.createElement("span");
      element.contentEditable = "false";
      element.dataset.token = key;
      if (pillLook === "chip") {
        // A grey pill: the name, ellipsed, and a round cross.
        Object.assign(element.style, {
          display: "inline-flex",
          alignItems: "center",
          verticalAlign: "middle",
          boxSizing: "border-box",
          minWidth: `${theme.spacing.xl * 3 + theme.spacing.m - 2}px`,
          margin: `${theme.spacing.s * 0.75}px`,
          padding: `${theme.spacing.s}px`,
          borderRadius: `${theme.shape.extraLarge}px`,
          backgroundColor: theme.colors.outlineVariant,
          color: theme.colors.onSurface,
          fontFamily: theme.typography.bodyLarge.fontFamily,
          fontSize: `${theme.typography.bodyLarge.fontSize}px`,
          lineHeight: "normal",
          userSelect: "none",
        });
        const name = document.createElement("span");
        name.textContent = labelOf.get(key) ?? key;
        Object.assign(name.style, {
          flexGrow: "1",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        });
        element.appendChild(name);
        if (!disabled) {
          const close = document.createElement("span");
          close.setAttribute("role", "button");
          close.setAttribute(
            "aria-label",
            `${removeLabel ?? ""} ${name.textContent}`.trim(),
          );
          close.dataset.remove = "true";
          close.textContent = "×";
          Object.assign(close.style, {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginLeft: `${theme.spacing.s + theme.spacing.xs / 2}px`,
            width: "1.2em",
            height: "1.2em",
            borderRadius: "100%",
            backgroundColor: theme.colors.outline,
            color: theme.colors.surface,
            fontWeight: "bold",
            cursor: "pointer",
          });
          element.appendChild(close);
        }
        return element;
      }
      Object.assign(element.style, {
        display: "inline-flex",
        alignItems: "center",
        gap: `${theme.spacing.xs}px`,
        margin: `0 ${theme.spacing.xs / 2}px`,
        padding: `0 ${theme.spacing.s}px`,
        borderRadius: `${theme.shape.small}px`,
        backgroundColor: theme.colors.primaryContainer,
        color: theme.colors.onPrimaryContainer,
        fontFamily: theme.typography.labelLarge.fontFamily,
        fontSize: `${theme.typography.labelLarge.fontSize}px`,
        fontWeight: String(theme.typography.labelLarge.fontWeight),
        lineHeight: `${theme.typography.labelLarge.lineHeight}px`,
        userSelect: "none",
      });
      const text = document.createElement("span");
      text.textContent = labelOf.get(key) ?? key;
      element.appendChild(text);
      if (!disabled) {
        const close = document.createElement("span");
        close.setAttribute("role", "button");
        close.setAttribute(
          "aria-label",
          `${removeLabel ?? ""} ${text.textContent}`.trim(),
        );
        close.dataset.remove = "true";
        close.textContent = "×";
        Object.assign(close.style, { cursor: "pointer", opacity: "0.7" });
        element.appendChild(close);
      }
      return element;
    };

    // Draws the text into the host when it is not what the host already holds.
    useLayoutEffect(() => {
      const element = host.current;
      if (!element) return;
      makeEditable(element, disabled);
      if (
        drawn.current?.signature === signature &&
        drawn.current.value === value &&
        readText(element) === value
      )
        return;
      element.replaceChildren(
        ...splitTokens(value).map((segment) =>
          segment.kind === "text"
            ? document.createTextNode(segment.text)
            : pill(segment.key),
        ),
      );
      drawn.current = { value, signature };
      // The redraw took the cursor with it: a variable inserted next goes to the end.
      range.current = null;
      redrawn.current = true;
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, signature, disabled, removeLabel, theme, pillLook]);

    const emit = () => {
      const element = host.current;
      if (!element) return;
      const text = readText(element);
      drawn.current = { value: text, signature };
      redrawn.current = false;
      onChangeRef.current(text);
    };

    // The cursor outlives the focus: a variable chosen from a list elsewhere goes where it was.
    useEffect(() => {
      const keep = () => {
        const selection = window.getSelection();
        if (
          selection?.rangeCount &&
          host.current?.contains(selection.anchorNode)
        ) {
          if (redrawn.current && selection.anchorNode === host.current) return;
          redrawn.current = false;
          range.current = selection.getRangeAt(0).cloneRange();
        }
      };
      document.addEventListener("selectionchange", keep);
      return () => document.removeEventListener("selectionchange", keep);
    }, []);

    useImperativeHandle(ref, () => ({
      insert: (key) => {
        const element = host.current;
        if (!element) return;
        const at = range.current ?? document.createRange();
        if (!range.current) {
          at.selectNodeContents(element);
          at.collapse(false);
        }
        at.deleteContents();
        const node = pill(key);
        at.insertNode(node);
        at.setStartAfter(node);
        at.collapse(true);
        range.current = at;
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(at);
        emit();
      },
      focus: () => host.current?.focus(),
    }));

    return (
      <View testID={testID} style={[styles.column, style]}>
        {!!label && (
          <Typography variant="labelMedium" color="onSurfaceVariant">
            {label}
          </Typography>
        )}
        <div style={{ position: "relative" }}>
          <div
            ref={host}
            data-testid={testID && `${testID}-input`}
            role="textbox"
            aria-multiline="true"
            aria-label={label}
            aria-disabled={disabled || undefined}
            onInput={emit}
            onClick={(event) => {
              const close = (event.target as HTMLElement).closest?.(
                "[data-remove]",
              );
              if (!close) return;
              close.parentElement?.remove();
              emit();
            }}
            style={{
              boxSizing: "border-box",
              height,
              overflowY: "auto",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              outline: "none",
              padding: theme.spacing.m,
              border: `1px solid ${theme.colors.outline}`,
              borderRadius: theme.shape.small,
              color: theme.colors.onSurface,
              fontFamily: theme.typography.bodyLarge.fontFamily,
              fontSize: theme.typography.bodyLarge.fontSize,
              lineHeight: `${theme.typography.bodyLarge.lineHeight}px`,
              ...inputStyle,
            }}
          />
          {!value && !!placeholder && (
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                top: theme.spacing.m,
                left: theme.spacing.m,
                pointerEvents: "none",
                color: theme.colors.onSurfaceVariant,
                fontFamily: theme.typography.bodyLarge.fontFamily,
                fontSize: theme.typography.bodyLarge.fontSize,
                lineHeight: `${theme.typography.bodyLarge.lineHeight}px`,
              }}
            >
              {placeholder}
            </div>
          )}
        </div>
      </View>
    );
  },
);
TokenTextEditor.displayName = "TokenTextEditor";

export default TokenTextEditor;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    column: { gap: theme.spacing.xs },
  });
