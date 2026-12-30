// The `api` reads of one view (or one editor): each source with its
// parameters is asked for once and kept, and what draws it is told when it
// answers.

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
} from "react";

import type { BuilderHost } from "../BuilderHost";
import { apiKey, type ApiState } from "../core/data";

const LOADING: ApiState = { status: "loading" };
const FAILED: ApiState = { status: "failed" };

export interface ApiStore {
  subscribe(listener: () => void): () => void;
  /** Grows with every answer. */
  version(): number;
  state(key: string): ApiState | undefined;
  read(
    host: BuilderHost,
    source: string,
    params: Record<string, unknown>,
  ): { key: string; state: ApiState };
}

export const createApiStore = (): ApiStore => {
  const states = new Map<string, ApiState>();
  const listeners = new Set<() => void>();
  let version = 0;
  const answer = (key: string, state: ApiState) => {
    states.set(key, state);
    version += 1;
    listeners.forEach((listener) => listener());
  };
  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    version: () => version,
    state: (key) => states.get(key),
    read: (host, source, params) => {
      const key = apiKey(host.apiScope, source, params);
      let state = states.get(key);
      if (!state) {
        states.set(key, (state = LOADING));
        // Asked after the render that needs it: the host may set state of its own.
        Promise.resolve()
          .then(() => host.resolveApi!(source, params))
          .then(
            (value) => answer(key, { status: "ready", value }),
            () => answer(key, FAILED),
          );
      }
      return { key, state };
    },
  };
};

export const ApiStoreContext = createContext<ApiStore | null>(null);

/**
 * The store given, else the one around, else one of its own; and the count of
 * answers so far.
 */
export const useApiStore = (given?: ApiStore): [ApiStore, number] => {
  const around = useContext(ApiStoreContext);
  const [own] = useState(() => given ?? around ?? createApiStore());
  const store = given ?? around ?? own;
  const version = useSyncExternalStore(
    store.subscribe,
    store.version,
    store.version,
  );
  return [store, version];
};
