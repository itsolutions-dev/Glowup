import React, { useMemo, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Platform,
  AccessibilityActionEvent,
  GestureResponderEvent,
  LayoutChangeEvent,
  StyleProp,
  ViewStyle,
} from "react-native";
import { useTheme, Theme, getFocusRing } from "../providers/ThemeProvider";
import { useInteractionFeedback } from "../providers/InteractionFeedback";
import { a11yState } from "./internal/a11yState";
import { focusVisible } from "./internal/focusVisible";
import { mix } from "polished";
import { colorRoleTokens, type ColorRole } from "./internal/colorRole";

/**
 * How a pointer moves the value: `"drag"` only by dragging the thumb,
 * `"click"` only by jumping to where the track is pressed, `"both"` either.
 */
export type SliderInteraction = "both" | "drag" | "click";

interface KeyEventLike {
  key: string;
  preventDefault?: () => void;
}

export interface SliderProps {
  value: number;
  onValueChange: (value: number) => void;
  onSlidingComplete?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  showValueLabel?: boolean;
  /**
   * The value bubble over the thumb: `"drag"` shows it while the thumb is
   * dragged, `"always"` keeps it on screen. Left out, the bubble is drawn
   * while dragging when `showValueLabel` is set, and not otherwise.
   */
  valueLabel?: "drag" | "always";
  /** The colour role of the filled track and the thumb. Defaults to `"primary"`. */
  color?: ColorRole;
  /** Draw a tick at every step (requires step > 0). */
  marks?: boolean;
  /**
   * What a pointer (finger or mouse) may do: `"both"` drags the thumb and
   * jumps to where the track is pressed, `"drag"` only drags the thumb,
   * `"click"` only jumps to the pressed point. The keyboard (arrows, Page
   * Up/Down, Home/End) and assistive actions work in every mode. Defaults to
   * `"both"`.
   */
  interaction?: SliderInteraction;
  /**
   * `"soft"` is the quiet slider: the filled track in the role's container colour, a white thumb ringed in
   * the role's colour, and a value bubble in the container colour drawn as a drop pointing at the thumb.
   * Defaults to `"default"`.
   */
  look?: "default" | "soft";
  /** Blocks the pointer, the keyboard and assistive actions, and dims the slider. */
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  /**
   * Report each step the thumb crosses to `ThemeProvider`'s
   * `onInteractionFeedback` (haptics), as a selection. Only with a `step`: a
   * continuous slider would report every pixel. Defaults to true.
   */
  feedback?: boolean;
}

const THUMB_SIZE = 20;
/** Room for the value bubble above the thumb: a few digits at labelSmall. */
const VALUE_BOX = 96;
const TRACK_HEIGHT = 4;
/** The soft look: a thinner thumb on a thicker track, drawn in the role's container deepened towards its colour (this share of the container). */
const SOFT_THUMB = 16;
const SOFT_TRACK = 8;
const SOFT_FILL = 0.65;

const Slider = ({
  value,
  onValueChange,
  onSlidingComplete,
  min = 0,
  max = 100,
  step,
  label,
  showValueLabel = false,
  valueLabel,
  color = "primary",
  look = "default",
  marks = false,
  interaction = "both",
  disabled,
  style,
  feedback = true,
}: SliderProps) => {
  const { theme } = useTheme();
  const emitFeedback = useInteractionFeedback(feedback);
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const role = useMemo(() => colorRoleTokens(theme, color), [theme, color]);
  const soft = look === "soft";
  const softFill = mix(SOFT_FILL, role.container, role.main);

  // The track's width: the touch area minus the half thumb kept free at each end.
  const [trackWidth, setTrackWidth] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [focused, setFocused] = useState(false);
  const areaRef = useRef<View>(null);
  // Where the touch area starts on the page. A grant reads it from the event
  // itself (pageX - locationX), so the first touch never waits for a measure.
  const areaPageX = useRef(0);
  // How far the grab was from the thumb's centre, so a drag does not jump.
  const grabOffset = useRef(0);

  const clamp = useCallback(
    (raw: number) => {
      let next = Math.min(max, Math.max(min, raw));
      if (step && step > 0) {
        next = Math.round((next - min) / step) * step + min;
        next = Math.min(max, Math.max(min, next));
      }
      return next;
    },
    [min, max, step],
  );

  const valueFromPage = useCallback(
    (pageX: number) => {
      if (trackWidth === 0) return clamp(value);
      const along = (pageX - areaPageX.current - THUMB_SIZE / 2) / trackWidth;
      return clamp(min + along * (max - min));
    },
    [trackWidth, min, max, clamp, value],
  );

  // One selection tick per step crossed, never for a continuous slider.
  const change = useCallback(
    (next: number) => {
      if (step && step > 0 && next !== clamp(value)) emitFeedback("selection");
      onValueChange(next);
    },
    [step, clamp, value, emitFeedback, onValueChange],
  );

  const ratio = max > min ? (clamp(value) - min) / (max - min) : 0;
  const thumbCentre = THUMB_SIZE / 2 + ratio * trackWidth;
  const dragsThumb = interaction !== "click";
  const jumps = interaction !== "drag";

  const handleGrant = useCallback(
    (event: GestureResponderEvent) => {
      const { pageX, locationX } = event.nativeEvent;
      if (typeof pageX === "number" && typeof locationX === "number") {
        areaPageX.current = pageX - locationX;
      }
      setDragging(true);
      if (jumps) {
        grabOffset.current = 0;
        change(valueFromPage(pageX));
      } else {
        // "drag": the thumb was grabbed, keep the grip where it was.
        grabOffset.current = (locationX ?? thumbCentre) - thumbCentre;
      }
      // `true` keeps a natively scrolling page out of a thumb drag on Android:
      // refusing termination is not enough there, and the page took the
      // gesture as soon as the finger drifted up or down (10/11).
      return dragsThumb;
    },
    [jumps, change, valueFromPage, thumbCentre, dragsThumb],
  );

  const handleMove = useCallback(
    (event: GestureResponderEvent) => {
      if (!dragsThumb) return;
      change(valueFromPage(event.nativeEvent.pageX - grabOffset.current));
    },
    [dragsThumb, change, valueFromPage],
  );

  const handleRelease = useCallback(
    (event: GestureResponderEvent) => {
      setDragging(false);
      onSlidingComplete?.(
        valueFromPage(event.nativeEvent.pageX - grabOffset.current),
      );
    },
    [onSlidingComplete, valueFromPage],
  );

  const handleTerminate = useCallback(() => {
    setDragging(false);
    onSlidingComplete?.(clamp(value));
  }, [onSlidingComplete, clamp, value]);

  // "drag" only takes a touch that starts on the thumb.
  const shouldStart = (event?: GestureResponderEvent) => {
    if (disabled) return false;
    if (interaction !== "drag") return true;
    const x = event?.nativeEvent?.locationX;
    return typeof x !== "number" || Math.abs(x - thumbCentre) <= THUMB_SIZE;
  };

  const onAreaLayout = useCallback(() => {
    // Fallback for a grant that carries no locationX.
    areaRef.current?.measureInWindow?.((x) => {
      areaPageX.current = x;
    });
  }, []);
  const onTrackLayout = useCallback((event: LayoutChangeEvent) => {
    setTrackWidth(event.nativeEvent.layout.width);
  }, []);

  // Keyboard and assistive technology, whatever the pointer may do.
  const keyStep = step && step > 0 ? step : (max - min) / 100;
  const commit = (next: number) => {
    const target = clamp(next);
    if (target === clamp(value)) return;
    change(target);
    onSlidingComplete?.(target);
  };
  const onKeyDown = (event: KeyEventLike) => {
    if (disabled) return;
    const current = clamp(value);
    let next: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowUp":
        next = current + keyStep;
        break;
      case "ArrowLeft":
      case "ArrowDown":
        next = current - keyStep;
        break;
      case "PageUp":
        next = current + 10 * keyStep;
        break;
      case "PageDown":
        next = current - 10 * keyStep;
        break;
      case "Home":
        next = min;
        break;
      case "End":
        next = max;
        break;
      default:
        return;
    }
    event.preventDefault?.();
    commit(next);
  };

  // Web: a real slider for the browser (focusable, with its value); native:
  // an adjustable element with increment and decrement actions.
  const semantics =
    Platform.OS === "web"
      ? ({
          role: "slider",
          tabIndex: disabled ? -1 : 0,
          "aria-label": label,
          "aria-valuemin": min,
          "aria-valuemax": max,
          "aria-valuenow": clamp(value),
          "aria-disabled": disabled || undefined,
          "aria-orientation": "horizontal",
          onKeyDown,
          onFocus: () => setFocused(true),
          onBlur: () => setFocused(false),
        } as object)
      : {
          accessibilityRole: "adjustable" as const,
          accessibilityLabel: label,
          accessibilityValue: { min, max, now: clamp(value) },
          accessibilityActions: [
            { name: "increment" as const },
            { name: "decrement" as const },
          ],
          onAccessibilityAction: (event: AccessibilityActionEvent) => {
            if (disabled) return;
            const { actionName } = event.nativeEvent;
            if (actionName === "increment") commit(clamp(value) + keyStep);
            if (actionName === "decrement") commit(clamp(value) - keyStep);
          },
        };

  const thumbLeft = ratio * trackWidth;
  const bubbleShown =
    valueLabel === "always" ||
    (dragging && (showValueLabel || valueLabel === "drag"));

  const markRatios = useMemo(() => {
    if (!marks || !step || step <= 0 || max <= min) return [];
    const count = Math.floor((max - min) / step);
    if (count > 100) return []; // avoid rendering hundreds of ticks
    return Array.from(
      { length: count + 1 },
      (_, i) => (i * step) / (max - min),
    );
  }, [marks, step, min, max]);

  return (
    <View style={[styles.wrapper, style, disabled && { opacity: 0.38 }]}>
      {(label || showValueLabel) && (
        <View style={styles.labelRow}>
          {label ? (
            <Text
              style={[
                theme.typography.bodySmall,
                { color: theme.colors.primary },
              ]}
            >
              {label}
            </Text>
          ) : (
            <View />
          )}
          {showValueLabel && (
            <Text
              style={[
                theme.typography.bodySmall,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              {clamp(value)}
            </Text>
          )}
        </View>
      )}

      <View
        ref={areaRef}
        style={styles.touchArea}
        {...a11yState("slider", { disabled })}
        {...semantics}
        onLayout={onAreaLayout}
        onStartShouldSetResponder={shouldStart}
        // A dragged thumb is not taken over by a ScrollView; a tap is.
        onResponderTerminationRequest={() => !dragsThumb}
        onResponderGrant={handleGrant}
        onResponderMove={handleMove}
        onResponderRelease={handleRelease}
        onResponderTerminate={handleTerminate}
      >
        <View
          pointerEvents="none"
          onLayout={onTrackLayout}
          style={[
            styles.track,
            soft && { height: SOFT_TRACK, borderRadius: SOFT_TRACK / 2 },
          ]}
        >
          <View
            style={[
              styles.activeTrack,
              {
                width: `${ratio * 100}%`,
                backgroundColor: soft ? softFill : role.main,
              },
              soft && { height: SOFT_TRACK, borderRadius: SOFT_TRACK / 2 },
            ]}
          />
          {markRatios.map((r, i) => (
            <View
              key={i}
              style={[
                styles.mark,
                {
                  left: `${r * 100}%`,
                  backgroundColor:
                    r <= ratio ? role.onMain : theme.colors.onSurfaceVariant,
                },
              ]}
            />
          ))}
        </View>

        <View
          pointerEvents="none"
          style={[
            styles.thumb,
            { left: thumbLeft, backgroundColor: role.main },
            soft && {
              width: SOFT_THUMB,
              height: SOFT_THUMB,
              borderRadius: SOFT_THUMB / 2,
              marginLeft: (THUMB_SIZE - SOFT_THUMB) / 2,
              backgroundColor: theme.colors.surface,
              borderWidth: 2,
              borderColor: softFill,
            },
            dragging && styles.thumbActive,
            focusVisible(focused) && getFocusRing(theme),
          ]}
        >
          {bubbleShown && (
            <View style={[styles.valueBubbleBox, soft && styles.valueDropBox]}>
              <View style={[styles.valueBubble, soft && styles.valueDrop]}>
                {/* Only the shape is turned: turned and turned back, the
                    number was drawn crooked. */}
                {soft && (
                  <View
                    style={[
                      styles.valueDropShape,
                      { backgroundColor: softFill },
                    ]}
                  />
                )}
                <Text
                  style={[
                    theme.typography.labelSmall,
                    {
                      color: soft
                        ? theme.colors.onSurface
                        : theme.colors.surface,
                    },
                  ]}
                >
                  {clamp(value)}
                </Text>
              </View>
            </View>
          )}
        </View>
      </View>
    </View>
  );
};

export default Slider;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrapper: {
      width: "100%",
    },
    labelRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 4,
      marginHorizontal: 4,
    },
    touchArea: {
      height: 40,
      justifyContent: "center",
      ...Platform.select({
        web: {
          cursor: "pointer",
          touchAction: "none" as any,
          // The thumb shows its own focus ring.
          outlineStyle: "none" as any,
        },
      }),
    },
    track: {
      // Half a thumb free at each end, so the thumb stays inside the touch area.
      marginHorizontal: THUMB_SIZE / 2,
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT / 2,
      backgroundColor: theme.colors.surfaceContainerHighest,
      overflow: "hidden",
    },
    activeTrack: {
      height: TRACK_HEIGHT,
      borderRadius: TRACK_HEIGHT / 2,
      backgroundColor: theme.colors.primary,
    },
    mark: {
      position: "absolute",
      top: TRACK_HEIGHT / 2 - 1,
      width: 2,
      height: 2,
      borderRadius: 1,
      marginLeft: -1,
    },
    thumb: {
      position: "absolute",
      width: THUMB_SIZE,
      height: THUMB_SIZE,
      borderRadius: THUMB_SIZE / 2,
      backgroundColor: theme.colors.primary,
      alignItems: "center",
      ...Platform.select({
        web: {
          boxShadow: `0 1px 3px ${theme.colors.shadow}4D`,
        },
        ios: {
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.3,
          shadowRadius: 3,
        },
        android: {
          elevation: 2,
        },
      }),
    },
    thumbActive: {
      transform: [{ scale: 1.2 }],
    },
    // An absolute child of the 20 px thumb is held to its width on iOS and
    // Android: "40" wrapped into a 4 over a cut 0 (10/11). The bubble sits in
    // a wider box centred on the thumb, and takes its own width inside it.
    valueBubbleBox: {
      position: "absolute",
      top: -32,
      width: VALUE_BOX,
      left: (THUMB_SIZE - VALUE_BOX) / 2,
      alignItems: "center",
    },
    // A drop: a circle with one square corner, turned so that the corner points at the thumb.
    valueDrop: {
      width: 24,
      height: 24,
      paddingHorizontal: 0,
      paddingVertical: 0,
      backgroundColor: "transparent",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 4,
    },
    valueDropShape: {
      ...StyleSheet.absoluteFill,
      borderRadius: 12,
      borderBottomRightRadius: 0,
      transform: [{ rotate: "45deg" }],
    },
    // The drop is 24 + 4 tall and its point rests on the thumb: it sits 4 px lower than the bar.
    valueDropBox: { top: -28 },
    valueBubble: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: theme.colors.onSurface,
    },
  });
