// The toolbar of a pivot (`toolbar` on PivotGrid), the same on web and phone: Fields and Format at the left,
// Export to Excel, Fullscreen and Reset at the right, as in the CRM's AuraPivot table; under it the filter bar when
// the report has filters. The export reads the grid's model at the
// tap, so the file holds what is on screen (the groups the person left open). Fullscreen shows the same
// engine in the library's full-screen dialog; Reset puts back the layout the engine had when the grid
// first appeared (groups and sorting), not its data, unless the app gives its own `onReset` (an app that
// applies a saved configuration resets to that). Fields opens the field panel (fields/FieldPanel.tsx), Format the number format (fields/FormatPanel.tsx).
import React, { useRef, useState } from "react";
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Dialog, IconButton, useTheme } from "@its/glowup-ui";
import type PivotEngine from "../core/PivotEngine";
import { PivotExportError } from "../export/errors";
import { saveXlsx } from "../export/save";
import usePivotMatrix from "../hooks/usePivotMatrix";
import { gridToXlsx, xlsxName } from "../export/xlsx";
import type { LocalizationDictionary } from "../localization/types";
import { caption } from "./caption";
import ConfigurationBar from "./ConfigurationBar";
import FieldPanel from "../fields/FieldPanel";
import FormatPanel from "../fields/FormatPanel";
import FilterBar, { FILTER_BAR_HEIGHT } from "../fields/FilterBar";
import { useEngineVersion } from "../hooks/useEngineVersion";
import { DEFAULT_HEIGHT } from "./layout";
import { buildGridModel } from "./model";
import type { PivotGridProps } from "./props";

const TOOLBAR_HEIGHT = 48;
// The full-screen dialog's header (56 px, which holds the buttons) and the bottom padding of its body.
const DIALOG_HEADER = 56;
// ponytail: the status and navigation bars on a phone, guessed (the package cannot read the safe-area
// insets without depending on react-native-safe-area-context); the grid scrolls inside the dialog if the
// guess is short. The web has no bars.
const SYSTEM_BARS = Platform.OS === "web" ? 0 : 100;

// What a person reads when an export fails; the cause itself goes to the developer's console.
const EXPORT_ERRORS = {
  "native-missing": [
    "exportUnavailable",
    "Export to Excel is not available in this app.",
  ],
  unsupported: ["exportNoSharing", "This device cannot share files."],
  other: ["exportFailed", "The export did not work. Try again."],
} as const;

// The three buttons; each one's name is also its tooltip (hover on the web, a long press on a phone).
const Buttons = ({
  inDialog,
  localization,
  busy,
  onExport,
  onFullscreen,
  onReset,
}: {
  inDialog: boolean;
  localization: LocalizationDictionary | undefined;
  busy: boolean;
  onExport: () => void;
  onFullscreen: () => void;
  onReset: () => void;
}) => {
  const exportLabel = caption(
    localization,
    "toolbar",
    "exportExcel",
    "Export to Excel",
  );
  const fullscreenLabel = inDialog
    ? caption(localization, "toolbar", "exitFullscreen", "Exit Fullscreen")
    : caption(localization, "toolbar", "fullscreen", "Fullscreen");
  const resetLabel = caption(localization, "buttons", "reset", "Reset");
  return (
    <View style={styles.buttons}>
      <IconButton
        icon="microsoft-excel"
        accessibilityLabel={exportLabel}
        title={exportLabel}
        onClick={onExport}
        loading={busy}
      />
      <IconButton
        icon={inDialog ? "fullscreen-exit" : "fullscreen"}
        accessibilityLabel={fullscreenLabel}
        title={fullscreenLabel}
        onClick={onFullscreen}
      />
      <IconButton
        icon="restore"
        accessibilityLabel={resetLabel}
        title={resetLabel}
        onClick={onReset}
      />
    </View>
  );
};

type PivotFrameProps = Omit<PivotGridProps, "toolbar"> & {
  Grid: React.ComponentType<PivotGridProps>;
  /** The app's own controls, before the configurations and the Fields button. */
  leading?: React.ReactNode;
};

const PivotFrame = ({
  Grid,
  engine,
  localization,
  height = DEFAULT_HEIGHT,
  fileName,
  onReset,
  leading: own,
  configurations,
  look,
  measureWidths,
  measureTones,
}: PivotFrameProps) => {
  // What only the grid reads: how it is drawn.
  const looks = { look, measureWidths, measureTones };
  const { theme } = useTheme();
  const window = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState(false);
  const [format, setFormat] = useState(false);
  // The filter bar takes its row only while the report has filters.
  useEngineVersion(engine);
  const filterBar = engine.getSlice().filters?.length ? FILTER_BAR_HEIGHT : 0;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The layout to reset to is taken the first time this engine has rows to show, not at mount: an app
  // often mounts the grid on an empty engine and sets the data and the report after a fetch. The data
  // is left out: a reset puts back the layout, never rows the app has replaced since.
  const { matrix } = usePivotMatrix(engine);
  const [initial, setInitial] = useState<{
    engine: PivotEngine;
    report: unknown;
  } | null>(null);
  if ((matrix?.sourceRows?.length ?? 0) > 0 && initial?.engine !== engine) {
    setInitial({
      engine,
      report: { ...engine.getReport(), dataSource: undefined },
    });
  }

  // Two taps in the same frame both see `busy` still false: the ref stops the second one.
  const exporting = useRef(false);
  const exportXlsx = async () => {
    if (exporting.current) return;
    exporting.current = true;
    setError(null);
    setBusy(true);
    try {
      const model = buildGridModel({
        matrix: engine.processMatrix(),
        slice: engine.getSlice(),
        format: engine.getFormat(),
        metadata: engine.getMetadata(),
        locale: engine.getLocale(),
        localization,
      });
      await saveXlsx(gridToXlsx(model), xlsxName(fileName));
    } catch (e) {
      if (__DEV__) console.warn(e);
      const [key, fallback] =
        EXPORT_ERRORS[e instanceof PivotExportError ? e.code : "other"];
      const message = caption(localization, "toolbar", key, fallback);
      setError(message);
      // iOS has no live regions: say it.
      if (Platform.OS === "ios")
        AccessibilityInfo.announceForAccessibility(message);
    } finally {
      exporting.current = false;
      setBusy(false);
    }
  };

  const reset = () => {
    setError(null);
    if (onReset) onReset();
    else if (initial?.engine === engine) engine.setReport(initial.report);
  };

  const buttons = (inDialog: boolean) => (
    <Buttons
      inDialog={inDialog}
      localization={localization}
      busy={busy}
      onExport={exportXlsx}
      onFullscreen={() => setOpen(!inDialog)}
      onReset={reset}
    />
  );

  const fieldsLabel = caption(localization, "toolbar", "fields", "Fields");
  const formatLabel = caption(localization, "toolbar", "format", "Format");
  const leading = (
    <View style={styles.buttons}>
      {own}
      {configurations && (
        <ConfigurationBar
          configurations={configurations}
          localization={localization}
        />
      )}
      <IconButton
        icon="table-pivot"
        accessibilityLabel={fieldsLabel}
        title={fieldsLabel}
        onClick={() => setFields(true)}
      />
      <IconButton
        icon="format-paint"
        accessibilityLabel={formatLabel}
        title={formatLabel}
        onClick={() => setFormat(true)}
      />
    </View>
  );

  // The message takes the room beside the buttons, two lines at most, so the grid keeps its height.
  const errorText = error ? (
    <Text
      testID="pivot-export-error"
      role="alert"
      accessibilityLiveRegion="polite"
      numberOfLines={2}
      style={[
        theme.typography.bodySmall,
        styles.error,
        { color: theme.colors.error },
      ]}
    >
      {error}
    </Text>
  ) : null;

  return (
    <>
      <View>
        <View style={styles.bar}>
          {leading}
          <View style={styles.slot}>{errorText}</View>
          {buttons(false)}
        </View>
        <FilterBar engine={engine} localization={localization} />
        <Grid
          {...looks}
          engine={engine}
          localization={localization}
          height={height - TOOLBAR_HEIGHT - filterBar}
        />
      </View>
      <Dialog
        fullScreen
        visible={open}
        onClose={() => setOpen(false)}
        closeIcon={false}
        // A full-screen dialog has one row of actions, in its header.
        actions={
          <>
            {leading}
            {buttons(true)}
          </>
        }
        testID="pivot-fullscreen"
      >
        {errorText}
        <FilterBar engine={engine} localization={localization} />
        <Grid
          {...looks}
          engine={engine}
          localization={localization}
          height={Math.max(
            320,
            window.height -
              DIALOG_HEADER -
              theme.spacing.l -
              SYSTEM_BARS -
              filterBar,
          )}
        />
      </Dialog>
      <FieldPanel
        engine={engine}
        localization={localization}
        visible={fields}
        onClose={() => setFields(false)}
      />
      <FormatPanel
        engine={engine}
        localization={localization}
        visible={format}
        onClose={() => setFormat(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  bar: {
    height: TOOLBAR_HEIGHT,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  slot: { flex: 1, justifyContent: "center" },
  buttons: { flexDirection: "row", alignItems: "center", gap: 4 },
  error: { paddingHorizontal: 8 },
});

export default PivotFrame;
