import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Appearance, Platform, TextStyle } from "react-native";

import { mix } from "polished";
import themeConfig from "./theme.json";
import {
  InteractionFeedbackContext,
  type InteractionFeedbackHandler,
  type InteractionFeedbackKind,
} from "./InteractionFeedback";
import { palettes, type ThemePalette } from "./palettes";
import { DensityContext, type Density } from "./Density";
import { applyWebScrollbars } from "./webScrollbars";
import {
  ComponentDefaultsContext,
  mergeComponentDefaults,
  type ComponentDefaults,
} from "./ComponentDefaults";

/**
 * The design tokens exactly as `theme.json` declares them.
 *
 * Spelled out instead of derived with `typeof themeConfig` on purpose: a public
 * type derived from the JSON import makes the emitted `.d.ts` import
 * `./theme.json`, which is not shipped with the type declarations (bob's
 * typescript target emits `.d.ts` only) and would force every consumer to
 * enable `resolveJsonModule`. The `_ThemeTokensInSync` guard at the bottom of
 * this block fails `tsc` if these types and `theme.json` ever drift apart.
 */
export interface ThemeStatusTokens {
  info: string;
  infoContainer: string;
  neutral: string;
  neutralContainer: string;
  onInfo: string;
  onInfoContainer: string;
  onNeutral: string;
  onNeutralContainer: string;
  onSuccess: string;
  onSuccessContainer: string;
  onWarning: string;
  onWarningContainer: string;
  success: string;
  successContainer: string;
  warning: string;
  warningContainer: string;
}

export interface ThemeColorTokens extends ThemeStatusTokens {
  background: string;
  boxShadow: string;
  error: string;
  errorContainer: string;
  inverseOnSurface: string;
  inversePrimary: string;
  inverseSurface: string;
  onBackground: string;
  onError: string;
  onErrorContainer: string;
  onPrimary: string;
  onPrimaryContainer: string;
  onSecondary: string;
  onSecondaryContainer: string;
  onSurface: string;
  onSurfaceVariant: string;
  onTertiary: string;
  onTertiaryContainer: string;
  outline: string;
  outlineVariant: string;
  primary: string;
  primaryContainer: string;
  scrim: string;
  secondary: string;
  secondaryContainer: string;
  shadow: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  surfaceContainerLow: string;
  surfaceDim: string;
  surfaceTint: string;
  surfaceVariant: string;
  tertiary: string;
  tertiaryContainer: string;
}

/** Spacing scale, in density-independent pixels. */
export interface ThemeSpacingTokens {
  xs: number;
  s: number;
  m: number;
  l: number;
  xl: number;
}

/** Corner radii, in density-independent pixels. */
export interface ThemeShapeTokens {
  small: number;
  medium: number;
  large: number;
  extraLarge: number;
}

/** A corner radius as a component token gives it: a `shape` token's name, or pixels. */
export type ShapeValue = keyof ThemeShapeTokens | number;

/**
 * The look of the components that a palette can set apart from the colours,
 * resolved for the current scheme: radii in pixels, one web shadow per token.
 * Read it as `theme.components`; `theme.json` holds the defaults and a palette
 * overrides them through `ThemePalette.components`.
 */
export interface ThemeComponentTokens {
  paper: {
    /** The colour role of each elevation level's surface, 0 to 5. */
    surface: (keyof ThemeColorTokens)[];
    /**
     * The web `box-shadow` of each elevation level, 0 to 5; `"none"` draws
     * none. iOS and Android keep their own shadow per level.
     */
    shadow: string[];
  };
  button: {
    /** The type role of the label. */
    typography: TypographyVariant;
    /** Vertical padding at the normal density (an outlined button takes its 1px border from it). */
    paddingVertical: number;
    /** Vertical padding at the dense density. */
    densePaddingVertical: number;
    paddingHorizontal: number;
    radius: number;
  };
  chip: {
    /** The radius of a `"rounded"` chip. */
    radius: number;
  };
  dialog: {
    radius: number;
  };
  snackbar: {
    radius: number;
    paddingVertical: number;
    paddingHorizontal: number;
    /** The web `box-shadow`; iOS and Android keep their own. */
    shadow: string;
  };
  table: {
    /** The colour role of the header row's background (`TableHead`). */
    headerSurface: keyof ThemeColorTokens;
    /**
     * The type role of a header cell's text. `null` keeps the header's own
     * look: the palette's `labelLarge` font at weight 700, the platform's size.
     */
    headerTypography: TypographyVariant | null;
    /**
     * The font size of a compact cell (`TableCell textSize="compact"`, which a
     * `fit` `DataGrid` draws): `bodyMedium` at this size, its line height
     * scaled to match.
     */
    compactCellFontSize: number;
  };
}

/**
 * The component tokens as `theme.json` and a palette declare them: a radius
 * may name a `shape` token (so it follows a palette's `shape`), and a shadow
 * is given for each scheme.
 */
export interface ThemeComponentSpec {
  paper: {
    surface: ThemeComponentTokens["paper"]["surface"];
    shadow: { light: string[]; dark: string[] };
  };
  button: Omit<ThemeComponentTokens["button"], "radius"> & {
    radius: ShapeValue;
  };
  chip: { radius: ShapeValue };
  dialog: { radius: ShapeValue };
  snackbar: Omit<ThemeComponentTokens["snackbar"], "radius" | "shadow"> & {
    radius: ShapeValue;
    shadow: { light: string; dark: string };
  };
  table: ThemeComponentTokens["table"];
}

/** What a palette sets differently, merged per token over `theme.json`'s `components`. */
export type ThemeComponentOverrides = {
  [K in keyof ThemeComponentSpec]?: Partial<ThemeComponentSpec[K]>;
};

/**
 * A brand gradient for one scheme: the two colours it runs between and the
 * colour of the content drawn on it.
 */
export type ThemeGradient = { from: string; to: string; on: string };

/** The named icon sizes: `Icon` takes one of these or a number of pixels. */
export type IconSize = "small" | "medium" | "large" | "xlarge";

/** Animation durations, from the shortest to the longest. */
export type MotionDuration =
  | "short1"
  | "short2"
  | "short3"
  | "short4"
  | "medium1"
  | "medium2"
  | "medium3"
  | "medium4"
  | "long1"
  | "long2";

/** Material 3 easing curves a transition can follow. */
export type MotionEasing =
  | "standard"
  | "standardDecelerate"
  | "standardAccelerate"
  | "emphasizedDecelerate"
  | "emphasizedAccelerate";

/**
 * Animation timing: durations in milliseconds and cubic-bezier control points
 * `[x1, y1, x2, y2]`. Read it through `useMotion()`, which honours the OS
 * setting for reduced motion.
 */
export interface ThemeMotionTokens {
  duration: Record<MotionDuration, number>;
  easing: Record<MotionEasing, [number, number, number, number]>;
}

/**
 * Colours for data, apart from the UI roles: fixed like the status roles (a
 * brand palette does not change them), each set validated for colour-blind
 * separation and against the light and the dark surfaces.
 */
export interface ThemeChartTokens {
  /**
   * One colour per series, in this order and never cycled: the order is what
   * keeps neighbours apart for colour-blind readers. Past eight series, fold
   * the rest into "Other" or split the chart.
   */
  categorical: string[];
  /** One hue, light to dark, for a magnitude (a heatmap, a choropleth). */
  sequential: string[];
  /** Two poles and a grey middle, for values above and below a reference. */
  diverging: { negative: string; neutral: string; positive: string };
}

/** Material 3 type scale roles carried by the theme. */
export type TypographyVariant =
  | "displayLarge"
  | "displayMedium"
  | "displaySmall"
  | "headlineLarge"
  | "headlineMedium"
  | "headlineSmall"
  | "titleLarge"
  | "titleMedium"
  | "titleSmall"
  | "labelLarge"
  | "labelMedium"
  | "labelSmall"
  | "bodyLarge"
  | "bodyMedium"
  | "bodySmall";

export interface Theme {
  colors: ThemeColorTokens;
  typography: { [key in TypographyVariant]: TextStyle };
  spacing: ThemeSpacingTokens;
  shape: ThemeShapeTokens;
  /**
   * Per-component look (card surfaces and shadows, button, chip, dialog and
   * snackbar shape) for the current scheme and palette.
   */
  components: ThemeComponentTokens;
  /** Icon sizes in density-independent pixels, by name. */
  iconSize: Record<IconSize, number>;
  motion: ThemeMotionTokens;
  /**
   * The brand gradient of the current scheme, with the colour of what is drawn
   * on it, or `null` when the palette declares none. Not a `theme.json` token:
   * it belongs to the palette (`ThemePalette.gradient`). Draw it with
   * `gradientStyle(theme.gradient.from, theme.gradient.to)` and paint on it
   * with `theme.gradient.on`.
   */
  gradient: ThemeGradient | null;
  /** The chart palette of the current scheme. */
  charts: ThemeChartTokens;
  isDark: boolean;
}

// Type-level only: emits no JavaScript and, being unexported, no declaration
// either. If a token is added to or removed from theme.json, one of these stops
// being `true` and `npm run type-check` fails here instead of shipping a theme
// whose public type lies about its contents.
type Exact<A, B> = [A] extends [B] ? ([B] extends [A] ? true : false) : false;
type AllTrue<T extends true[]> = T;
// The alias IS the assertion: tsc checks it where it is declared, so nothing
// needs to reference it afterwards.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
type _ThemeTokensInSync = AllTrue<
  [
    Exact<ThemeColorTokens, typeof themeConfig.colors.light>,
    Exact<ThemeColorTokens, typeof themeConfig.colors.dark>,
    Exact<ThemeSpacingTokens, typeof themeConfig.spacing>,
    Exact<ThemeShapeTokens, typeof themeConfig.shape>,
    // The JSON types a radius or a role name as `string`: the names are compared.
    Exact<keyof ThemeComponentSpec, keyof typeof themeConfig.components>,
    Exact<
      keyof ThemeComponentSpec["paper"],
      keyof typeof themeConfig.components.paper
    >,
    Exact<
      keyof ThemeComponentSpec["button"],
      keyof typeof themeConfig.components.button
    >,
    Exact<
      keyof ThemeComponentSpec["chip"],
      keyof typeof themeConfig.components.chip
    >,
    Exact<
      keyof ThemeComponentSpec["dialog"],
      keyof typeof themeConfig.components.dialog
    >,
    Exact<
      keyof ThemeComponentSpec["snackbar"],
      keyof typeof themeConfig.components.snackbar
    >,
    Exact<
      keyof ThemeComponentSpec["table"],
      keyof typeof themeConfig.components.table
    >,
    Exact<IconSize, keyof typeof themeConfig.iconSize>,
    // The JSON types a curve as `number[]`, so the tuple itself cannot be
    // compared: the names are.
    Exact<MotionDuration, keyof typeof themeConfig.motion.duration>,
    Exact<MotionEasing, keyof typeof themeConfig.motion.easing>,
    Exact<ThemeChartTokens, typeof themeConfig.charts.light>,
    Exact<ThemeChartTokens, typeof themeConfig.charts.dark>,
    Exact<TypographyVariant, keyof typeof themeConfig.typography>,
  ]
>;

/**
 * The scheme a `ThemeProvider` is set to: `"light"`, `"dark"`, or `"system"` to
 * follow the device's setting.
 */
export type ThemeMode = "light" | "dark" | "system";

interface ThemeContextType {
  theme: Theme;
  /** Switches to the scheme opposite the one showing, as an explicit `"light"` or `"dark"`. */
  toggleTheme: () => void;
  /** The scheme chosen: `"system"` while it follows the device. */
  mode: ThemeMode;
  /** Chooses a scheme, `"system"` included. In a controlled provider it only calls `onModeChange`. */
  setMode: (mode: ThemeMode) => void;
  /** The colour set the theme is currently resolved from. */
  palette: ThemePalette;
  /** Swap the colour set at runtime — every `useTheme()` re-renders. */
  setPalette: (palette: ThemePalette) => void;
}

const baseComponents = themeConfig.components as ThemeComponentSpec;

/**
 * `theme.json`'s component tokens with a palette's overrides merged per token,
 * resolved for one scheme: shape names become pixels, shadows the scheme's.
 */
const resolveComponents = (
  overrides: ThemeComponentOverrides | undefined,
  shape: ThemeShapeTokens,
  dark: boolean,
): ThemeComponentTokens => {
  const spec: ThemeComponentSpec = {
    paper: { ...baseComponents.paper, ...overrides?.paper },
    button: { ...baseComponents.button, ...overrides?.button },
    chip: { ...baseComponents.chip, ...overrides?.chip },
    dialog: { ...baseComponents.dialog, ...overrides?.dialog },
    snackbar: { ...baseComponents.snackbar, ...overrides?.snackbar },
    table: { ...baseComponents.table, ...overrides?.table },
  };
  const radius = (value: ShapeValue) =>
    typeof value === "number" ? value : shape[value];
  const scheme = dark ? "dark" : "light";
  return {
    paper: {
      surface: spec.paper.surface,
      shadow: spec.paper.shadow[scheme],
    },
    button: { ...spec.button, radius: radius(spec.button.radius) },
    chip: { radius: radius(spec.chip.radius) },
    dialog: { radius: radius(spec.dialog.radius) },
    snackbar: {
      ...spec.snackbar,
      radius: radius(spec.snackbar.radius),
      shadow: spec.snackbar.shadow[scheme],
    },
    table: spec.table,
  };
};

// Outside a provider: the theme a provider gives with no OS preference, so a
// component looks the same with or without one (it used to be dark).
const ThemeContext = createContext<ThemeContextType>({
  theme: {
    colors: palettes.baseline.light,
    typography: themeConfig.typography as any,

    spacing: themeConfig.spacing,
    shape: themeConfig.shape,
    components: resolveComponents(undefined, themeConfig.shape, false),
    iconSize: themeConfig.iconSize,
    motion: themeConfig.motion as ThemeMotionTokens,
    gradient: null,
    charts: themeConfig.charts.light,
    isDark: false,
  },
  toggleTheme: () => {},
  mode: "system",
  setMode: () => {},
  palette: palettes.baseline,
  setPalette: () => {},
});

const baseTypography = themeConfig.typography as Theme["typography"];

/** The default scale with a palette's overrides spread over each variant. */
const mergeTypography = (
  overrides: ThemePalette["typography"],
): Theme["typography"] => {
  if (!overrides) return baseTypography;
  const merged = { ...baseTypography };
  (Object.keys(overrides) as TypographyVariant[]).forEach((variant) => {
    merged[variant] = { ...baseTypography[variant], ...overrides[variant] };
  });
  return merged;
};

const subscribeToScheme = (onChange: () => void) => {
  const subscription = Appearance.addChangeListener(onChange);
  return () => subscription.remove();
};
const getScheme = () => Appearance.getColorScheme();
// A server render has no OS to ask. `useColorScheme` answers anyway, with
// whatever the platform module guesses in Node, and a reader on a dark OS then
// hydrates dark components over light HTML: React throws #418 and rebuilds the
// page. "No preference" on the server, the real scheme straight after
// hydration. Native never hydrates, so it never asks for this snapshot.
const getServerScheme = () => null;

export const ThemeProvider = ({
  children,
  initialPalette = palettes.baseline,
  onInteractionFeedback,
  density,
  themeScrollbars = true,
  componentDefaults,
  initialMode = "system",
  mode: controlledMode,
  onModeChange,
}: {
  children: React.ReactNode;
  /**
   * The scheme to start on: `"light"`, `"dark"`, or `"system"` to follow the
   * device. Read once, on mount: an app that stores the reader's choice passes
   * it here and starts on it, with no flash of the other scheme. Defaults to
   * `"system"`.
   */
  initialMode?: ThemeMode;
  /**
   * Controls the scheme: the provider shows this one, and `toggleTheme` and
   * `setMode` only call `onModeChange`. Leave it out to let the provider keep
   * the choice itself (starting from `initialMode`).
   */
  mode?: ThemeMode;
  /**
   * Called with the scheme chosen through `toggleTheme` or `setMode`, in either
   * mode: store it to start on it next time.
   */
  onModeChange?: (mode: ThemeMode) => void;
  /**
   * The colour set to start on — one of `palettes`, or anything
   * `createPalette` returns. Read once, on mount: call `setPalette` from
   * `useTheme()` to change it afterwards.
   */
  initialPalette?: ThemePalette;
  /**
   * Called when the user presses, toggles or selects through one of the
   * library's controls: wire it to haptics (`@its/glowup-device/haptics`'s
   * `hapticFeedback`) or anything else. A control opts out with
   * `feedback={false}`. Without it a nested provider inherits the outer one's.
   */
  onInteractionFeedback?: InteractionFeedbackHandler;
  /**
   * The default `density` of every control inside (`Input`, `Select`, `Button`,
   * `DataGrid`); a control's own `density` prop still wins. A nested provider
   * without one inherits the outer one's. Defaults to `"normal"`.
   */
  density?: Density;
  /**
   * On the web, draws the browser's own scrollbars from the theme (a thin thumb
   * in the `outline` colour, no arrows) and sets `color-scheme` to the theme's
   * mode, so a textarea's or a list's scrollbar is not a light box in a dark
   * page. One rule on the document, rewritten when the theme changes; a
   * `ScrollArea` still hides its native bar. Pass `false` to leave the browser's
   * scrollbars alone. Defaults to `true`; does nothing on iOS and Android.
   */
  themeScrollbars?: boolean;
  /**
   * Props every use of a component inside takes unless it says otherwise:
   * `{ IconButton: { variant: "tonal" } }`. A nested provider's are merged over
   * the outer one's. Keep its identity stable (declare it outside render).
   */
  componentDefaults?: ComponentDefaults;
}) => {
  const systemScheme = useSyncExternalStore(
    subscribeToScheme,
    getScheme,
    getServerScheme,
  );
  const [palette, setPalette] = useState<ThemePalette>(initialPalette);
  const [ownMode, setOwnMode] = useState<ThemeMode>(initialMode);
  const controlled = controlledMode !== undefined;
  const chosen = controlled ? controlledMode : ownMode;
  // The scheme showing: the chosen one, or the device's while it is "system".
  const mode = chosen === "system" ? (systemScheme ?? "light") : chosen;

  // Read from a ref, so an inline `onModeChange` does not change `setMode`
  // (and with it the context every themed component reads).
  const onModeChangeRef = useRef(onModeChange);
  useEffect(() => {
    onModeChangeRef.current = onModeChange;
  }, [onModeChange]);
  const setMode = useCallback(
    (next: ThemeMode) => {
      if (!controlled) setOwnMode(next);
      onModeChangeRef.current?.(next);
    },
    [controlled],
  );

  const toggleTheme = useCallback(() => {
    setMode(mode === "light" ? "dark" : "light");
  }, [mode, setMode]);

  // Stable across unrelated re-renders of whatever mounts the provider: some
  // seventy components memoise their styles on `theme`, so a fresh object on
  // every render would rebuild every StyleSheet in the tree each time.
  const theme = useMemo<Theme>(() => {
    const shape = palette.shape
      ? { ...themeConfig.shape, ...palette.shape }
      : themeConfig.shape;
    return {
      colors: mode === "dark" ? palette.dark : palette.light,
      typography: mergeTypography(palette.typography),
      spacing: themeConfig.spacing,
      shape,
      components: resolveComponents(palette.components, shape, mode === "dark"),
      iconSize: themeConfig.iconSize,
      motion: themeConfig.motion as ThemeMotionTokens,
      gradient: palette.gradient?.[mode === "dark" ? "dark" : "light"] ?? null,
      charts:
        mode === "dark" ? themeConfig.charts.dark : themeConfig.charts.light,
      isDark: mode === "dark",
    };
  }, [palette, mode]);

  useEffect(() => {
    if (!themeScrollbars) return undefined;
    return applyWebScrollbars({
      thumb: theme.colors.outline,
      dark: theme.isDark,
    });
  }, [themeScrollbars, theme]);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      mode: chosen,
      setMode,
      palette,
      setPalette,
    }),
    [theme, toggleTheme, chosen, setMode, palette],
  );

  // Its own context, and a stable function reading the latest handler: an
  // inline `onInteractionFeedback` must not re-render every control (nor sit
  // in the theme's value, which some seventy components depend on).
  const handlerRef = useRef(onInteractionFeedback);
  useEffect(() => {
    handlerRef.current = onInteractionFeedback;
  }, [onInteractionFeedback]);
  const emit = useCallback((kind: InteractionFeedbackKind) => {
    try {
      handlerRef.current?.(kind);
    } catch {
      // Feedback decorates an interaction; it must never cancel the press.
    }
  }, []);
  const parentFeedback = useContext(InteractionFeedbackContext);
  const feedback = onInteractionFeedback ? emit : parentFeedback;
  const parentDensity = useContext(DensityContext);
  const parentDefaults = useContext(ComponentDefaultsContext);
  const defaults = useMemo(
    () => mergeComponentDefaults(parentDefaults, componentDefaults),
    [parentDefaults, componentDefaults],
  );

  return (
    <ThemeContext.Provider value={value}>
      <InteractionFeedbackContext.Provider value={feedback}>
        <DensityContext.Provider value={density ?? parentDensity}>
          <ComponentDefaultsContext.Provider value={defaults}>
            {children}
          </ComponentDefaultsContext.Provider>
        </DensityContext.Provider>
      </InteractionFeedbackContext.Provider>
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeContext;

/**
 * @param baseColor - The background of the component (e.g., colors.primary)
 * @param stateColor - The text/icon color (e.g., colors.onPrimary)
 * @param state - 'hover' | 'press' | 'focus'
 */
export const getStateColor = (
  baseColor: string,
  stateColor: string,
  state: "hover" | "press" | "focus",
) => {
  const opacities = {
    hover: 0.08,
    focus: 0.1,
    press: 0.12,
  };
  const weight = opacities[state] || 0;
  // `mix` against the keyword `transparent` returns the state colour fully
  // opaque, which paints a solid disc over a standard `IconButton` on hover.
  const base = baseColor === "transparent" ? "rgba(0, 0, 0, 0)" : baseColor;
  return mix(weight, stateColor, base);
};

/**
 * The halo only: shadow on web and iOS, elevation on Android (unless
 * `androidElevation` is off: a field must not get a new style at focus on
 * Android, it made the app hide the keyboard right after showing it).
 */
const haloStyles = (
  glowColor: string,
  inner: boolean,
  androidElevation = true,
) =>
  Platform.select({
    web: {
      boxShadow: inner
        ? `0 0 0 1px ${glowColor}, 0 0 0 4px ${glowColor}33`
        : `0 0 0 4px ${glowColor}33`,
      transition: "all 0.2s ease-in-out" as any,
    },
    ios: {
      shadowColor: glowColor,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.25,
      shadowRadius: 8,
    },
    android: androidElevation ? { elevation: 4 } : undefined,
  }) ?? {};

/**
 * Hover, press and focus feedback that cannot move anything: no border width,
 * no padding, no size. For a control that has no border of its own when idle
 * (a button, a chip, a tab); `getGlowStyles` is for the ones that always do.
 */
export const getFocusRing = (theme: Theme, error?: string) =>
  haloStyles(error ? theme.colors.error : theme.colors.primary, true);

/**
 * Border colour and halo for a control that always draws a 1px border (a
 * field). The width is the same idle and active, so focusing never resizes it;
 * a control without a border uses `getFocusRing` instead.
 */
export const getGlowStyles = (
  theme: Theme,
  isActive: boolean,
  error?: string,
) => {
  if (!isActive && !error) {
    return {
      borderColor: theme.colors.outlineVariant,
      borderWidth: 1,
    };
  }

  const glowColor = error ? theme.colors.error : theme.colors.primary;

  return {
    borderColor: glowColor,
    borderWidth: 1,
    ...haloStyles(glowColor, false, false),
  };
};
