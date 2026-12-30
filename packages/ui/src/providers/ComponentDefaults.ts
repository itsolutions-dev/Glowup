import { createContext, useContext } from "react";
import type { ButtonProps } from "../components/Button";
import type { ChipProps } from "../components/Chip";
import type { DataGridProps } from "../components/DataGrid";
import type { DialogProps } from "../components/Dialog/Dialog";
import type { FABProps } from "../components/FAB";
import type { IconButtonProps } from "../components/IconButton";
import type { ListItemProps } from "../components/List/ListItem";
import type { PageHeaderProps } from "../components/PageHeader";
import type { StatusBadgeProps } from "../components/StatusBadge";
import type { TableProps } from "../components/Table";

/**
 * The props an app sets once for every use of a component, through
 * `ThemeProvider`'s `componentDefaults`. A prop given where the component is
 * used wins over its default here.
 */
export interface ComponentDefaults {
  Button?: Partial<ButtonProps>;
  Chip?: Partial<ChipProps>;
  DataGrid?: Partial<DataGridProps>;
  Dialog?: Partial<DialogProps>;
  FAB?: Partial<FABProps>;
  IconButton?: Partial<IconButtonProps>;
  ListItem?: Partial<ListItemProps>;
  PageHeader?: Partial<PageHeaderProps>;
  StatusBadge?: Partial<StatusBadgeProps>;
  Table?: Partial<TableProps>;
}

export const ComponentDefaultsContext = createContext<ComponentDefaults>({});

/** A nested provider's defaults over the outer one's, component by component. */
export const mergeComponentDefaults = (
  outer: ComponentDefaults,
  inner: ComponentDefaults | undefined,
): ComponentDefaults => {
  if (!inner) return outer;
  const merged: Record<string, object> = { ...outer };
  Object.entries(inner).forEach(([name, props]) => {
    merged[name] = { ...merged[name], ...props };
  });
  return merged as ComponentDefaults;
};

/**
 * A component's props with the app's defaults under them: a prop left out, or
 * passed `undefined`, takes the default.
 */
export function useDefaultProps<P extends object>(
  name: keyof ComponentDefaults,
  props: P,
): P {
  const defaults = useContext(ComponentDefaultsContext)[name];
  if (!defaults) return props;
  const merged = { ...defaults } as Record<string, unknown>;
  Object.entries(props).forEach(([key, value]) => {
    if (value !== undefined) merged[key] = value;
  });
  return merged as P;
}
