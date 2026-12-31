import React, { useMemo, useState } from "react";
import {
  View,
  Image as RNImage,
  ImageSourcePropType,
  ImageResizeMode,
  StyleSheet,
  StyleProp,
  ViewStyle,
  DimensionValue,
} from "react-native";
import Icons from "./Glyph";
import { Theme, useTheme } from "../providers/ThemeProvider";
import Skeleton from "./Skeleton";
import { imageSourceKey } from "./internal/imageSource";
import { MaterialCommunityIconsGlyphs } from "./types";
import { RadiusValue, resolveRadius } from "./Layout/tokens";

export interface ImageProps {
  source: ImageSourcePropType;
  /**
   * Alternative text. Required — an image with no accessible name is invisible
   * to screen readers.
   */
  alt: string;
  /** Swapped in when `source` fails to load or has no address (`{ uri: undefined }`). */
  fallbackSource?: ImageSourcePropType;
  /** Shown when loading fails and there is no `fallbackSource`, or that fails too. */
  fallbackIcon?: MaterialCommunityIconsGlyphs;
  width?: DimensionValue;
  height?: DimensionValue;
  /** Width divided by height. Use instead of `height` for fluid layouts. */
  ratio?: number;
  /** Corner radius — a shape token name or a raw radius. */
  radius?: RadiusValue;
  resizeMode?: ImageResizeMode;
  /** Renders a pulsing skeleton until the image resolves. Defaults to `true`. */
  showLoader?: boolean;
  onLoad?: () => void;
  onError?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * `react-native`'s Image plus the three things every app ends up writing
 * around it: a loading placeholder, a fallback for broken sources, and
 * token-driven corner radius.
 */
const Image = ({
  source,
  alt,
  fallbackSource,
  fallbackIcon = "image-broken-variant",
  width,
  height,
  ratio,
  radius,
  resizeMode = "cover",
  showLoader = true,
  onLoad,
  onError,
  style,
  testID,
}: ImageProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  // Identity of the source, not the object: callers routinely build
  // `{ uri }` inline, which would otherwise look like a new source on every
  // render and reset the loading state forever.
  const sourceKey = imageSourceKey(source);
  const fallbackKey = imageSourceKey(fallbackSource);

  // A genuinely new source deserves a fresh attempt, otherwise one broken URL
  // would permanently poison the component instance.
  const [loadedKey, setLoadedKey] = useState(sourceKey);
  // Width over height of the file that loaded, when the event reports it.
  const [loadedRatio, setLoadedRatio] = useState<number | null>(null);
  // The fallback that failed as well.
  const [failedFallback, setFailedFallback] = useState<string | null>(null);
  if (sourceKey !== loadedKey) {
    setLoadedKey(sourceKey);
    setLoading(true);
    setFailed(false);
    setFailedFallback(null);
    setLoadedRatio(null);
  }

  const borderRadius = resolveRadius(theme, radius) ?? 0;

  // Nothing to load is a failure from the start: no event would ever say so,
  // and the loader would pulse forever.
  const broken = failed || !sourceKey;
  const activeSource = broken && fallbackSource ? fallbackSource : source;
  const showBrokenState =
    broken && (!fallbackKey || failedFallback === fallbackKey);

  // With neither `height` nor `ratio` the frame would have no height at all:
  // it takes the picture's own proportions (a 4:3 placeholder until known).
  const sized = height !== undefined || ratio !== undefined;
  const asset =
    !sized && typeof activeSource === "number"
      ? RNImage.resolveAssetSource?.(activeSource)
      : null;
  const naturalRatio =
    loadedRatio ?? (asset?.height ? asset.width / asset.height : 4 / 3);

  const frameStyle: ViewStyle = {
    width: width ?? "100%",
    height,
    aspectRatio: sized ? ratio : naturalRatio,
    borderRadius,
  };

  return (
    <View style={[styles.frame, frameStyle, style]} testID={testID}>
      {showBrokenState ? (
        <View
          style={styles.broken}
          accessible
          accessibilityRole="image"
          accessibilityLabel={alt}
        >
          <Icons
            name={fallbackIcon}
            size={28}
            color={theme.colors.onSurfaceVariant}
          />
        </View>
      ) : (
        <RNImage
          source={activeSource}
          accessible
          accessibilityRole="image"
          accessibilityLabel={alt}
          resizeMode={resizeMode}
          style={styles.image}
          onLoadEnd={() => setLoading(false)}
          onLoad={(event) => {
            const { width: w, height: h } = event.nativeEvent?.source ?? {};
            if (w && h) setLoadedRatio(w / h);
            onLoad?.();
          }}
          onError={() => {
            setLoading(false);
            if (broken) setFailedFallback(fallbackKey);
            else setFailed(true);
            onError?.();
          }}
        />
      )}

      {showLoader && loading && !showBrokenState && (
        <View style={styles.loader} pointerEvents="none">
          <Skeleton width="100%" height="100%" borderRadius={borderRadius} />
        </View>
      )}
    </View>
  );
};

export default Image;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    frame: {
      overflow: "hidden",
      backgroundColor: theme.colors.surfaceContainerHighest,
    },
    image: { width: "100%", height: "100%" },
    broken: { flex: 1, alignItems: "center", justifyContent: "center" },
    loader: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  });
