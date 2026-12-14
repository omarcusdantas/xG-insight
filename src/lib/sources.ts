export type Source = "sofascore" | "365scores";

export const DEFAULT_SOURCE: Source = "sofascore";

export const SOURCE_PARAM = "source";

export const SOURCES: ReadonlyArray<{ id: Source; label: string; icon: string }> = [
  { id: "sofascore", label: "Sofascore", icon: "/icons/sofascore.png" },
  { id: "365scores", label: "365Scores", icon: "/icons/365scores.png" },
];

export function parseSource(raw: string | null | undefined): Source {
  return raw === "365scores" ? "365scores" : DEFAULT_SOURCE;
}

export function getSourceMeta(source: Source) {
  return SOURCES.find((s) => s.id === source) ?? SOURCES[0];
}

/** Route to a match page. Sofascore is the default source, so it keeps the bare URL. */
export function matchPath(id: string | number, source: Source): string {
  const base = `/match/${encodeURIComponent(String(id))}`;
  return source === DEFAULT_SOURCE ? base : `${base}?${SOURCE_PARAM}=${source}`;
}
