// A node that throws while it is drawn takes down only itself (spec §5): a
// bound value of a shape its component does not expect, a required prop the
// host left absent. The live view draws nothing in its place, the canvas a
// placeholder the admin can still select, and the rest of the page stays.

import React, { type ReactNode } from "react";

interface Props {
  /** What the node is drawn from: when it changes, the node is tried again. */
  watch: unknown;
  /** What stands in for the node while it fails; left out, nothing. */
  fallback?: ReactNode;
  /** Told of each failure, for the app's log. */
  onError?: (error: unknown) => void;
  children?: ReactNode;
}

interface State {
  failed: boolean;
  /** The `watch` the state belongs to. */
  watch: unknown;
}

/** React offers this only as a class component: there is no hook for it. */
export class NodeBoundary extends React.Component<Props, State> {
  state: State = { failed: false, watch: this.props.watch };

  static getDerivedStateFromError(): Partial<State> {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: Props, state: State): State | null {
    return props.watch === state.watch
      ? null
      : { failed: false, watch: props.watch };
  }

  componentDidCatch(error: unknown) {
    this.props.onError?.(error);
  }

  render() {
    return this.state.failed
      ? (this.props.fallback ?? null)
      : this.props.children;
  }
}
