// The frames of a screen as the editor knows them: the page header, and the
// two components that float over a grid (the FAB and the speed dial). Their
// actions are `ActionRef`s run through the host, so an action the host cannot
// run is not drawn, and a header keeps its other actions. They register with
// the Glowup components (`manifest.ts`).

import React from "react";
import {
  Button,
  FAB,
  PageHeader,
  SpeedDial,
  type PageHeaderProps,
} from "@its/glowup-ui";
import { useBuilderHost, type BuilderHost } from "../BuilderHost";
import type { ActionRef } from "../core/document";
import { isActionRef } from "../core/values";
import { useBuilderMode } from "../render/mode";

type Run = ActionRef["$action"];

/** Whether the host can run the action; a host that throws cannot. */
const available = (host: BuilderHost, ref: Run): boolean => {
  try {
    return host.actionAvailable(ref);
  } catch {
    return false;
  }
};

/** An action's reference, from what a document holds: `{ use }` or `{ $action: { use } }`. */
const runOf = (value: unknown): Run | undefined => {
  const ref = isActionRef(value)
    ? value.$action
    : (value as { use?: unknown } | null);
  return ref && typeof ref === "object" && typeof ref.use === "string"
    ? (ref as Run)
    : undefined;
};

/**
 * What the view does with an action: runs it through the host. On the canvas
 * every action is drawn (the host is the editor's, which runs nothing) and
 * pressing does nothing.
 */
const useActions = () => {
  const host = useBuilderHost();
  const edit = useBuilderMode() === "edit";
  return {
    shows: (ref: Run | undefined) => !!ref && (edit || available(host, ref)),
    run: (ref: Run) => () => {
      if (!edit) host.runAction(ref);
    },
  };
};

interface HeaderAction {
  label: string;
  icon?: string;
  variant?: "filled" | "tonal" | "outlined" | "text";
  action?: unknown;
}

const isHeaderAction = (value: unknown): value is HeaderAction =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as HeaderAction).label === "string";

/**
 * `PageHeader` with its actions held as data: `actions` is a list of
 * `{ label, icon?, variant?, action }`, `backAction` the action of the back
 * arrow. Each shows only while the host can run its action.
 */
export const PageHeaderNode = ({
  actions,
  backAction,
  children,
  style: _style,
  ...rest
}: Record<string, unknown>) => {
  const { shows, run } = useActions();
  const list = (Array.isArray(actions) ? actions : []).filter(isHeaderAction);
  const buttons = list.flatMap((one, index) => {
    const ref = runOf(one.action);
    return ref && shows(ref)
      ? [
          <Button
            key={index}
            variant={one.variant ?? "tonal"}
            iconName={one.icon as never}
            onClick={run(ref)}
          >
            {one.label}
          </Button>,
        ]
      : [];
  });
  // What the layout places in the header: its grid, or its children in a row.
  const placed = React.Children.toArray(children as React.ReactNode);
  const all = [...buttons, ...placed];
  // The view hands the action over as a function (`resolveProps`, which leaves
  // the prop out when the host cannot run it); a written `{ use }` is asked of the host here.
  const back = typeof backAction === "function" ? undefined : runOf(backAction);
  const onBack =
    typeof backAction === "function"
      ? (backAction as () => void)
      : back && shows(back)
        ? run(back)
        : undefined;
  return (
    <PageHeader
      {...(rest as unknown as PageHeaderProps)}
      onBack={onBack}
      actions={all.length > 0 ? all : undefined}
    />
  );
};

/** `FAB` held in its place by the grid: inline, pressing runs the action. */
export const FabNode = ({ onClick, ...rest }: Record<string, unknown>) => (
  <FAB
    {...(rest as object)}
    icon={(rest.icon as never) ?? "plus"}
    placement="inline"
    onClick={typeof onClick === "function" ? (onClick as () => void) : noop}
  />
);

const noop = () => {};

interface DialAction {
  id?: string | number;
  label: string;
  icon: string;
  action?: unknown;
}

const isDialAction = (value: unknown): value is DialAction =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as DialAction).label === "string" &&
  typeof (value as DialAction).icon === "string";

/**
 * `SpeedDial` with its actions held as data: `{ id?, label, icon, action }`,
 * each shown only while the host can run its action.
 */
export const SpeedDialNode = ({
  actions,
  mainIcon,
  ...rest
}: Record<string, unknown>) => {
  const { shows, run } = useActions();
  const list = (Array.isArray(actions) ? actions : []).filter(isDialAction);
  const shown = list.flatMap((one, index) => {
    const ref = runOf(one.action);
    return ref && shows(ref)
      ? [
          {
            id: one.id ?? index,
            label: one.label,
            icon: one.icon as never,
            onPress: run(ref),
          },
        ]
      : [];
  });
  return (
    <SpeedDial
      {...(rest as object)}
      mainIcon={(mainIcon as never) ?? "plus"}
      placement="inline"
      actions={shown}
    />
  );
};
