import { useCallback, useEffect, useSyncExternalStore } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router";
import { SOURCE_PARAM, DEFAULT_SOURCE, parseSource, type Source } from "../lib/sources";

const STORAGE_KEY = "xg-insight:source";

function readStorage(): Source {
  try {
    return parseSource(localStorage.getItem(STORAGE_KEY));
  } catch {
    return DEFAULT_SOURCE;
  }
}

let listeners: Array<() => void> = [];
let snapshot: Source = typeof window === "undefined" ? DEFAULT_SOURCE : readStorage();

function subscribe(listener: () => void) {
  listeners = [...listeners, listener];
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function getSnapshot(): Source {
  return snapshot;
}

function storeSource(next: Source) {
  if (next === snapshot) return;
  snapshot = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Persisting is best-effort; the in-memory value still applies.
  }
  for (const listener of listeners) listener();
}

/**
 * The active data source. On a match page the URL is the source of truth (so shared
 * links open with the right provider); elsewhere it's the last choice, remembered.
 */
export function useSource() {
  const stored = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_SOURCE);
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const onMatchRoute = pathname.startsWith("/match/");
  const source = onMatchRoute ? parseSource(searchParams.get(SOURCE_PARAM)) : stored;

  // Keep the remembered choice in step with the match being viewed, so that going
  // back to the home page doesn't silently flip to the other provider.
  useEffect(() => {
    if (onMatchRoute) storeSource(source);
  }, [onMatchRoute, source]);

  const setSource = useCallback(
    (next: Source) => {
      if (next === source) return;
      storeSource(next);
      if (onMatchRoute) navigate("/");
    },
    [source, onMatchRoute, navigate]
  );

  return { source, setSource } as const;
}
