import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  ScrollView,
  Pressable,
  StyleSheet,
  Platform,
  LayoutChangeEvent,
  StyleProp,
  ViewStyle,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from "react-native";
import Icons from "./Glyph";
import { useTheme, Theme } from "../providers/ThemeProvider";
import { a11yState } from "./internal/a11yState";
import { useReduceMotion } from "./internal/useReduceMotion";

export interface CarouselLabels {
  /** The arrow back. Defaults to "Previous slide". */
  previous?: string;
  /** The arrow forward. Defaults to "Next slide". */
  next?: string;
  /** The dot of a slide, counted from 1. Defaults to "Go to slide 2". */
  goTo?: (slide: number) => string;
}

export interface CarouselProps {
  children: React.ReactNode;
  /** A dot per page, which goes to it when pressed. Defaults to `true`. */
  showDots?: boolean;
  /** Overlay prev/next arrow buttons. */
  showArrows?: boolean;
  /**
   * Auto-advance interval in ms; 0 disables auto-play, and so does the OS's
   * reduced motion setting.
   */
  autoPlayInterval?: number;
  /** Fixed height; otherwise sized by the tallest page. */
  height?: number;
  onIndexChange?: (index: number) => void;
  /** The names of the arrows and the dots, for another language. */
  labels?: CarouselLabels;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const Carousel = ({
  children,
  showDots = true,
  showArrows = false,
  autoPlayInterval = 0,
  height,
  onIndexChange,
  labels,
  style,
  testID,
}: CarouselProps) => {
  const { theme } = useTheme();
  const reduceMotion = useReduceMotion();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const pages = useMemo(() => React.Children.toArray(children), [children]);
  const [containerWidth, setContainerWidth] = useState(0);
  const [scrolledTo, setScrolledTo] = useState(0);
  // The last page may have gone since it was scrolled to.
  const activeIndex = Math.max(0, Math.min(scrolledTo, pages.length - 1));
  // Mirrors activeIndex for the scroll handler and the auto-play timer, which
  // must act on the current page without doing it inside a state updater
  // (updaters run twice under StrictMode, so the callback and the scroll did too).
  const activeIndexRef = useRef(0);
  const scrollRef = useRef<ScrollView>(null);
  // Pause auto-play while the user is interacting
  const interacting = useRef(false);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    setContainerWidth(event.nativeEvent.layout.width);
  }, []);

  const goToIndex = useCallback(
    (index: number, animated = true) => {
      if (containerWidth === 0) return;
      const clamped = Math.max(0, Math.min(pages.length - 1, index));
      scrollRef.current?.scrollTo({
        x: clamped * containerWidth,
        animated,
      });
    },
    [containerWidth, pages.length],
  );

  const handleScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (containerWidth === 0) return;
      const index = Math.round(
        event.nativeEvent.contentOffset.x / containerWidth,
      );
      const clamped = Math.max(0, Math.min(pages.length - 1, index));
      if (clamped === activeIndexRef.current) return;
      activeIndexRef.current = clamped;
      setScrolledTo(clamped);
      onIndexChange?.(clamped);
    },
    [containerWidth, pages.length, onIndexChange],
  );

  // A rotation or a resize changes the page width, not the scroll offset:
  // without this the carousel is left between two pages.
  useEffect(() => {
    goToIndex(activeIndexRef.current, false);
  }, [containerWidth, goToIndex]);

  useEffect(() => {
    if (reduceMotion || !(autoPlayInterval > 0) || pages.length < 2) return;
    const timer = setInterval(() => {
      if (interacting.current) return;
      // handleScroll updates the index once the scroll lands.
      goToIndex((activeIndexRef.current + 1) % pages.length);
    }, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlayInterval, reduceMotion, pages.length, goToIndex]);

  return (
    <View style={[styles.wrapper, style]} onLayout={onLayout} testID={testID}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onScrollBeginDrag={() => {
          interacting.current = true;
        }}
        onScrollEndDrag={() => {
          interacting.current = false;
        }}
        style={height != null ? { height } : undefined}
        {...(Platform.OS === "web" && {
          // Snap fallback: react-native-web maps pagingEnabled onto CSS
          // scroll-snap, but older browsers need the explicit interval
          snapToInterval: containerWidth || undefined,
          decelerationRate: "fast" as const,
        })}
      >
        {pages.map((page, index) => (
          <View key={index} style={{ width: containerWidth || "100%" }}>
            {page}
          </View>
        ))}
      </ScrollView>

      {showArrows && pages.length > 1 && (
        <>
          {activeIndex > 0 && (
            <Pressable
              onPress={() => goToIndex(activeIndex - 1)}
              accessibilityRole="button"
              accessibilityLabel={labels?.previous ?? "Previous slide"}
              style={[styles.arrow, styles.arrowLeft]}
            >
              <Icons
                name="chevron-left"
                size={24}
                color={theme.colors.onSurface}
              />
            </Pressable>
          )}
          {activeIndex < pages.length - 1 && (
            <Pressable
              onPress={() => goToIndex(activeIndex + 1)}
              accessibilityRole="button"
              accessibilityLabel={labels?.next ?? "Next slide"}
              style={[styles.arrow, styles.arrowRight]}
            >
              <Icons
                name="chevron-right"
                size={24}
                color={theme.colors.onSurface}
              />
            </Pressable>
          )}
        </>
      )}

      {showDots && pages.length > 1 && (
        <View style={styles.dotsRow}>
          {pages.map((_, index) => (
            <Pressable
              key={index}
              onPress={() => goToIndex(index)}
              accessibilityRole="button"
              accessibilityLabel={
                labels?.goTo?.(index + 1) ?? `Go to slide ${index + 1}`
              }
              {...a11yState("button", { selected: index === activeIndex })}
              style={styles.dotPressable}
            >
              <View
                style={[
                  styles.dot,
                  index === activeIndex
                    ? { backgroundColor: theme.colors.primary, width: 20 }
                    : { backgroundColor: theme.colors.outlineVariant },
                ]}
              />
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
};

export default Carousel;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrapper: {
      width: "100%",
    },
    dotsRow: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      marginTop: theme.spacing.s,
      gap: 6,
    },
    dotPressable: {
      padding: 4,
      ...Platform.select({
        web: { cursor: "pointer" },
      }),
    },
    arrow: {
      position: "absolute",
      top: "50%",
      marginTop: -20,
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surfaceContainerHigh,
      opacity: 0.9,
      zIndex: 1,
      ...Platform.select({
        web: { cursor: "pointer" },
      }),
    },
    arrowLeft: {
      left: theme.spacing.s,
    },
    arrowRight: {
      right: theme.spacing.s,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      ...Platform.select({
        web: {
          transitionProperty: "background-color, width" as any,
          transitionDuration: "200ms" as any,
        },
      }),
    },
  });
