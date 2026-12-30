// The Glowup components as the editor knows them (spec §8): what each is, what
// it holds, its starting props and size, how a Form binds it (§11.7), and the
// props the inspector edits (`props.generated.json`, from the catalogue by
// `npm run gen:props`). They register when the package is imported.
// `editor-manifest.test.ts` holds every name here to the generated prop
// tables, and every catalogued component to an entry or a reason.

import {
  registerComponent,
  type ManifestEntry,
  type NodeKind,
} from "../core/registry";
import type { PropDescriptor } from "../core/props";
import { FabNode, PageHeaderNode, SpeedDialNode } from "./frames";
import generated from "./props.generated.json";

const PROPS = generated as unknown as Record<string, PropDescriptor[]>;

type Size = [w: number, h: number];

const entry = (
  type: string,
  kind: NodeKind,
  [group, icon]: [string, string],
  [w, h]: Size,
  [minW, minH]: Size,
  more: Partial<ManifestEntry> = {},
): ManifestEntry => ({
  type,
  kind,
  defaultProps: {},
  defaultSize: { w, h },
  minSize: { w: minW, h: minH },
  palette: { group, icon },
  props: PROPS[type] ?? [],
  ...more,
});

/** A new container's spacing: closer than the components' own 16. */
const SPACED = { spacing: { gap: 8, padding: 8 } };
/** A new container with no margin of its own. */
const FLUSH = { spacing: { gap: 8, padding: 0 } };
/** A row or a column: a new one places its children in cells, as every container. */
const GRIDDED = { startsAsGrid: true as const };
/** A stack, spaced by its own `spacing` prop while it flows. */
const STACK = {
  ...GRIDDED,
  ownGap: true as const,
  spacing: { padding: 0 },
};

/** A field: bound by a Form inside one, held in state outside. */
const field = (
  valueProp: string,
  trigger: string,
  initial: unknown,
  control?: boolean,
) => ({
  field: { valueProp, trigger, initial, ...(control ? { control } : {}) },
  controlled: { value: valueProp, onChange: trigger, initial },
});

/**
 * One grey pixel (the outline tone), stretched by the image: renders without a
 * network fetch, and as a PNG on every platform (Image on iOS and Android
 * does not decode SVG).
 */
const PLACEHOLDER = {
  uri: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGM4deQCAAS6Al/EENGiAAAAAElFTkSuQmCC",
};

/** A stack whose name fixes its direction: Stack's control for it is left out. */
const fixedDirection = (type: string) =>
  (PROPS[type] ?? []).filter((prop) => prop.name !== "direction");

const CHOICES = [
  { id: "1", label: "Option 1", value: "1" },
  { id: "2", label: "Option 2", value: "2" },
];
const PAIRS = [
  { label: "One", value: "one" },
  { label: "Two", value: "two" },
];

/** The header's actions, the back arrow's, and the line under the title: held as data, run by the host. */
const HEADER_PROPS: PropDescriptor[] = [
  {
    name: "subtitle",
    label: "Subtitle",
    control: "text",
    group: "data",
    bindable: true,
    type: "string",
  },
  {
    name: "actions",
    label: "Actions",
    control: "json",
    group: "actions",
    type: "{ label: string; icon?: string; variant?: string; action: ActionRef }[]",
  },
  {
    name: "backAction",
    label: "Back action",
    control: "action",
    group: "actions",
    optional: true,
  },
];

const F = "Foundations";
const A = "Actions";
const I = "Inputs";
const D = "Data Display";
const B = "Feedback";
const N = "Navigation";
const L = "Layout";

const ENTRIES: ManifestEntry[] = [
  // Foundations
  entry("Typography", "text", [F, "format-text"], [6, 1], [1, 1], {
    defaultProps: { variant: "bodyMedium" },
    defaultText: "Text",
  }),
  entry("Divider", "leaf", [F, "minus"], [6, 1], [1, 1]),
  entry("Paper", "grid", [F, "card-outline"], [6, 4], [2, 2], SPACED),
  entry("Card", "grid", [F, "card-text-outline"], [6, 4], [2, 2], {
    defaultProps: { variant: "outlined" },
    ...SPACED,
  }),
  entry("CardTitle", "leaf", [F, "format-title"], [6, 1], [2, 1], {
    defaultProps: { title: "Title" },
  }),
  entry("CardContent", "grid", [F, "card-text"], [6, 3], [2, 1], SPACED),
  entry("CardCover", "leaf", [F, "image-area"], [6, 3], [2, 2], {
    defaultProps: { source: PLACEHOLDER, alt: "Cover" },
  }),
  entry("CardActions", "flow", [F, "gesture-tap-button"], [6, 1], [2, 1], {
    direction: "row",
    accepts: ["Button", "IconButton", "ProgressButton"],
    ...GRIDDED,
  }),
  entry("Icon", "leaf", [F, "star-outline"], [1, 1], [1, 1], {
    defaultProps: { source: "star-outline" },
  }),

  // Actions
  entry("Button", "text", [A, "gesture-tap-button"], [3, 1], [1, 1], {
    defaultProps: { variant: "filled" },
    defaultText: "Button",
  }),
  entry("ProgressButton", "text", [A, "progress-check"], [3, 1], [1, 1], {
    defaultText: "Save",
  }),
  entry("IconButton", "leaf", [A, "heart-outline"], [1, 1], [1, 1], {
    defaultProps: { icon: "heart-outline", accessibilityLabel: "Like" },
  }),
  entry("Chip", "leaf", [A, "label-outline"], [2, 1], [1, 1], {
    defaultProps: { label: "Chip" },
  }),
  // Float over their grid at a corner: no cell, and the grid keeps them in place.
  entry("FAB", "leaf", [A, "plus-circle-outline"], [2, 1], [1, 1], {
    floating: true,
    defaultProps: { icon: "plus" },
    props: [
      ...(PROPS.FAB ?? []).filter(
        (prop) => prop.name !== "position" && prop.name !== "placement",
      ),
      {
        name: "onClick",
        label: "On click",
        control: "action",
        group: "actions",
      },
    ],
    render: FabNode,
  }),
  entry(
    "SpeedDial",
    "leaf",
    [A, "dots-vertical-circle-outline"],
    [2, 1],
    [1, 1],
    {
      floating: true,
      defaultProps: { mainIcon: "plus" },
      props: [
        ...(PROPS.SpeedDial ?? []).filter((prop) => prop.name !== "actions"),
        {
          name: "actions",
          label: "Actions",
          control: "json",
          group: "actions",
          type: "{ id?: string; label: string; icon: string; action: ActionRef }[]",
        },
      ],
      render: SpeedDialNode,
    },
  ),
  entry("ChipGroup", "leaf", [A, "label-multiple-outline"], [4, 1], [2, 1], {
    defaultProps: { options: PAIRS },
    controlled: { value: "value", onChange: "onChange", initial: null },
  }),
  entry(
    "ToggleButtonGroup",
    "leaf",
    [A, "toggle-switch-outline"],
    [4, 1],
    [2, 1],
    {
      defaultProps: { options: PAIRS },
      controlled: { value: "value", onChange: "onValueChange", initial: "one" },
    },
  ),
  entry("ButtonGroup", "leaf", [A, "view-week-outline"], [4, 1], [2, 1], {
    defaultProps: { options: PAIRS },
    controlled: { value: "value", onChange: "onValueChange", initial: "one" },
  }),
  entry("Clipboard", "leaf", [A, "content-copy"], [2, 1], [1, 1], {
    defaultProps: { value: "Text to copy" },
  }),

  // Inputs
  entry("Input", "leaf", [I, "form-textbox"], [4, 2], [2, 2], {
    defaultProps: { label: "Text" },
    ...field("value", "onChange", ""),
  }),
  entry("InputArea", "leaf", [I, "form-textarea"], [6, 3], [2, 2], {
    defaultProps: { label: "Message" },
    ...field("value", "onChange", ""),
  }),
  entry("PasswordField", "leaf", [I, "form-textbox-password"], [4, 2], [2, 2], {
    defaultProps: { label: "Password" },
    ...field("value", "onChange", ""),
  }),
  entry("NumberField", "leaf", [I, "numeric"], [3, 2], [2, 2], {
    defaultProps: { label: "Quantity" },
    ...field("value", "onChange", 0),
  }),
  entry("Select", "leaf", [I, "form-dropdown"], [4, 2], [2, 2], {
    defaultProps: { label: "Choice", options: CHOICES },
    ...field("value", "onChange", null),
  }),
  entry("Autocomplete", "leaf", [I, "magnify-expand"], [4, 2], [2, 2], {
    defaultProps: { label: "Search", options: CHOICES },
    ...field("value", "onChange", ""),
  }),
  entry("Checkbox", "leaf", [I, "checkbox-marked-outline"], [3, 1], [1, 1], {
    defaultProps: { label: "I agree" },
    ...field("checked", "onValueChange", false, true),
  }),
  entry(
    "CheckboxGroup",
    "leaf",
    [I, "checkbox-multiple-outline"],
    [4, 2],
    [2, 1],
    {
      defaultProps: { label: "Options", options: PAIRS },
      ...field("value", "onChange", []),
    },
  ),
  entry("RadioGroup", "leaf", [I, "radiobox-marked"], [4, 2], [2, 1], {
    defaultProps: { label: "Choice", options: CHOICES },
    ...field("value", "onValueChange", null),
  }),
  entry("Switch", "leaf", [I, "toggle-switch-outline"], [3, 1], [1, 1], {
    defaultProps: { label: "Enabled" },
    ...field("value", "onChange", false),
  }),
  entry("Slider", "leaf", [I, "tune-variant"], [4, 1], [2, 1], {
    defaultProps: { label: "Amount" },
    ...field("value", "onValueChange", 0),
  }),
  entry("SearchBar", "leaf", [I, "magnify"], [4, 1], [2, 1], {
    controlled: { value: "value", onChange: "onChange", initial: "" },
  }),
  entry("PinInput", "leaf", [I, "dialpad"], [4, 1], [2, 1], {
    defaultProps: { label: "Code" },
    ...field("value", "onChange", ""),
  }),
  entry("FormControl", "flow", [I, "form-select"], [4, 2], [1, 1], {
    ...GRIDDED,
    direction: "column",
  }),
  entry("DateTimePicker", "leaf", [I, "calendar-clock"], [4, 2], [2, 2], {
    defaultProps: { label: "Date and time" },
    ...field("value", "onChange", null),
  }),
  entry("DatePicker", "leaf", [I, "calendar"], [4, 2], [2, 2], {
    defaultProps: { label: "Date" },
    ...field("value", "onChange", null),
  }),
  entry("TimePicker", "leaf", [I, "clock-outline"], [4, 2], [2, 2], {
    defaultProps: { label: "Time" },
    ...field("value", "onChange", null),
  }),
  entry("Rating", "leaf", [I, "star-half-full"], [3, 1], [2, 1], {
    ...field("value", "onChange", 0),
  }),
  entry("HelperText", "text", [I, "help-circle-outline"], [4, 1], [1, 1], {
    defaultText: "Helper text",
  }),
  entry("Form", "grid", [I, "form-select"], [6, 4], [2, 2], {
    form: true,
    ...FLUSH,
  }),

  // Data display
  entry("Avatar", "leaf", [D, "account-circle-outline"], [1, 1], [1, 1], {
    defaultProps: { name: "Ada Lovelace" },
  }),
  entry("Badge", "leaf", [D, "numeric-1-circle-outline"], [1, 1], [1, 1]),
  entry("StatusBadge", "leaf", [D, "circle-medium"], [2, 1], [1, 1], {
    defaultProps: { label: "Active" },
  }),
  entry("DataGrid", "leaf", [D, "table"], [12, 6], [4, 3], {
    ownLoading: { while: ["data"], props: { data: [], loading: true } },
    defaultProps: {
      columns: [
        { id: "name", label: "Name" },
        { id: "role", label: "Role" },
      ],
      data: [
        { id: "1", name: "Ada Lovelace", role: "Engineer" },
        { id: "2", name: "Grace Hopper", role: "Admiral" },
      ],
    },
  }),
  entry("ListItem", "leaf", [D, "format-list-bulleted"], [4, 1], [2, 1], {
    defaultProps: { primaryText: "List item" },
  }),
  entry("ListSection", "flow", [D, "format-list-group"], [4, 3], [2, 1], {
    direction: "column",
    accepts: ["ListItem", "ListSubheader"],
    ...GRIDDED,
  }),
  entry("ListSubheader", "text", [D, "format-header-pound"], [4, 1], [1, 1], {
    defaultText: "Section",
  }),
  entry("Stat", "leaf", [D, "chart-line"], [3, 2], [2, 1], {
    defaultProps: { label: "Revenue", value: "€12,400" },
  }),
  entry("CaptionValue", "leaf", [D, "text-short"], [3, 1], [1, 1], {
    defaultProps: { caption: "Caption", value: "Value" },
  }),
  entry("Image", "leaf", [D, "image-outline"], [4, 3], [1, 1], {
    defaultProps: { source: PLACEHOLDER, alt: "Image" },
  }),
  entry("Link", "text", [D, "link-variant"], [2, 1], [1, 1], {
    defaultText: "Link",
  }),
  entry("CodeBlock", "leaf", [D, "code-braces"], [6, 2], [2, 1], {
    defaultProps: { code: 'const greeting = "hello";' },
  }),
  entry("QrCode", "leaf", [D, "qrcode"], [2, 3], [2, 2], {
    defaultProps: { value: "https://example.com" },
  }),
  entry("Tree", "leaf", [D, "file-tree-outline"], [4, 3], [2, 2], {
    defaultProps: {
      data: [
        {
          id: "1",
          label: "Documents",
          children: [{ id: "2", label: "Report.pdf" }],
        },
      ],
    },
  }),

  // Feedback
  entry("Banner", "leaf", [B, "information-outline"], [8, 2], [2, 1], {
    defaultProps: { message: "Something to know.", visible: true },
  }),
  entry("Skeleton", "leaf", [B, "card-bulleted-off-outline"], [4, 1], [1, 1]),
  entry("CircularProgress", "leaf", [B, "loading"], [1, 1], [1, 1]),
  entry("LinearProgress", "leaf", [B, "progress-helper"], [4, 1], [1, 1]),
  entry("EmptyState", "leaf", [B, "inbox-outline"], [6, 3], [2, 2], {
    defaultProps: { title: "Nothing here yet" },
  }),

  // Navigation
  entry("AppBar", "leaf", [N, "page-layout-header"], [12, 1], [4, 1], {
    defaultProps: { title: "Title" },
  }),
  entry("Toolbar", "flow", [N, "dots-horizontal"], [6, 1], [1, 1], {
    ...GRIDDED,
    direction: "row",
  }),
  entry("Breadcrumbs", "leaf", [N, "chevron-double-right"], [6, 1], [2, 1], {
    defaultProps: {
      items: [
        { id: "home", label: "Home" },
        { id: "page", label: "Page" },
      ],
    },
  }),
  entry("Pagination", "leaf", [N, "page-next-outline"], [4, 1], [2, 1], {
    defaultProps: { totalPages: 5 },
    controlled: { value: "activePage", onChange: "onChange", initial: 1 },
  }),
  entry("Stepper", "leaf", [N, "debug-step-over"], [8, 1], [3, 1], {
    defaultProps: { activeStep: 0, steps: ["Details", "Payment", "Done"] },
  }),
  entry("TabbedPanel", "tabs", [N, "tab"], [6, 4], [2, 2], {
    props: [
      {
        name: "trailing",
        label: "Trailing",
        control: "binding",
        group: "data",
        bindable: true,
      },
    ],
  }),

  // Layout
  // Its actions area holds what is dropped in it, on a grid.
  entry("PageHeader", "flow", [L, "page-layout-header"], [12, 2], [4, 1], {
    direction: "row",
    startsAsGrid: true,
    ownPadding: true,
    spacing: { gap: 8 },

    defaultProps: { title: "Title", variant: "card" },
    props: [
      ...(PROPS.PageHeader ?? []).filter((prop) => prop.name !== "hero"),
      ...HEADER_PROPS,
    ],
    render: PageHeaderNode,
  }),
  entry("Box", "grid", [L, "square-outline"], [6, 4], [1, 1], FLUSH),
  entry("Stack", "flow", [L, "view-sequential-outline"], [4, 3], [1, 1], {
    direction: "column",
    ...STACK,
  }),
  entry("VStack", "flow", [L, "view-sequential-outline"], [4, 3], [1, 1], {
    direction: "column",
    props: fixedDirection("VStack"),
    ...STACK,
  }),
  entry("HStack", "flow", [L, "view-column-outline"], [6, 1], [1, 1], {
    direction: "row",
    props: fixedDirection("HStack"),
    ...STACK,
  }),
  entry("Spacer", "leaf", [L, "arrow-expand-vertical"], [1, 1], [1, 1]),
  entry(
    "ScrollArea",
    "grid",
    [L, "gesture-swipe-vertical"],
    [6, 4],
    [2, 2],
    FLUSH,
  ),
];

/**
 * Without a prototype: a type read from a file ("constructor", "toString")
 * must not find what every object inherits and pass for a component.
 */
export const MANIFEST: Record<string, ManifestEntry> = Object.assign(
  Object.create(null),
  Object.fromEntries(ENTRIES.map((e) => [e.type, e])),
);

/** Catalogued components the palette leaves out, each with its reason. */
export const LEFT_OUT: Record<string, string> = {
  TouchableRipple: "A press wrapper with nothing to show on its own.",
  ToggleButton: "Used inside a ToggleButtonGroup, which is in the palette.",
  SplitButton: "A menu of actions, wired in code.",
  Download: "Needs a file and a save adapter, set in code.",
  RadioButton: "Used inside a RadioGroup, which is in the palette.",
  Editable: "Edits a value already on screen; a layout uses Input.",
  Upload: "Needs a picker adapter, set in code.",
  Table: "Built from row and cell parts; a layout uses DataGrid.",
  Tooltip: "An overlay around another component.",
  Accordion:
    "Shows its content by state; comes with the tabbed panel's treatment later (§16 Q5).",
  Carousel: "Slides with their own state; later.",
  IFrame: "An external page, on the web only.",
  Blink: "An attention effect around another component.",
  Snackbar: "An overlay: it opens over the page.",
  Dialog: "An overlay: it opens over the page.",
  AlertDialog: "An overlay: it opens over the page.",
  Popover: "An overlay: it opens over the page.",
  HoverCard: "An overlay: it opens over the page.",
  BottomSheet: "An overlay: it opens over the page.",
  Menu: "An overlay: it opens over the page.",
  Toast: "An imperative API, not a component on a page.",
  Collapse: "Shows its content by state; later (§16 Q5).",
  Portal: "Draws elsewhere in the tree: nothing to place.",
  NavBar: "Part of the app's frame, not of a screen's content.",
  NavigationRail: "Part of the app's frame, not of a screen's content.",
  Drawer: "Part of the app's frame, and an overlay on phones.",
  Tabs: "The palette's TabbedPanel brings Tabs and their panels together (§16 Q5).",
  TabContent:
    "The palette's TabbedPanel brings Tabs and their panels together (§16 Q5).",
  Center: "Centres one child: meaningless on a grid.",
  AbsoluteCenter: "Centres one child out of the flow: meaningless on a grid.",
  Break: "Cancels a container's padding: a detail for code.",
  Grid: "The responsive grid; GridLayout does this job in the editor.",
  GridLayout: "Every grid in the editor is a GridLayout already.",
  AspectRatio: "Keeps a ratio, and a grid item has both sides fixed.",
  PageTransition: "Wraps a whole page as the app navigates: not a part of one.",
  Page: "The root of a whole screen: the editor's canvas is one already.",
  Visible: "Shows content by window size; a layout stacks on phones by itself.",
  WeekStrip: "Days and a selected date held in code; later.",
  PrevNext: "Its label and its steps are held in code; later.",
  DayTimeline: "A day's events, data held in code; later.",
};

/** Entries with no prop to edit, each with its reason. */
export const NO_PROPS: Record<string, string> = {
  CardContent: "Only holds other components.",
  ListSubheader: "Only its text.",
};

for (const entry of Object.values(MANIFEST)) registerComponent(entry);
