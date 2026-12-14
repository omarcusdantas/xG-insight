import type { Source } from "./sources";

const MATCH_URL_REGEX = /\/match\/[^/]+\/([A-Za-z0-9]+)(?:[#?][^\s]*)?$/;

export function extractMatchId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^\d+$/.test(trimmed)) return trimmed;

  if (/^https?:\/\//i.test(trimmed) || trimmed.includes("sofascore.com")) {
    const match = trimmed.match(MATCH_URL_REGEX);
    return match ? match[1] : null;
  }

  return null;
}

const SCORES365_ID_REGEX = /[#?&](?:match)?id=(\d+)/i;

export interface ParsedMatchInput {
  id: string;
  source: Source;
}

/**
 * Resolves a pasted match URL or bare ID. A URL always wins over `currentSource`
 * (a 365Scores link opens as 365Scores); a bare numeric ID uses `currentSource`.
 */
export function parseMatchInput(input: string, currentSource: Source): ParsedMatchInput | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^\d+$/.test(trimmed)) return { id: trimmed, source: currentSource };

  if (trimmed.includes("365scores.com")) {
    const match = trimmed.match(SCORES365_ID_REGEX);
    return match ? { id: match[1], source: "365scores" } : null;
  }

  const id = extractMatchId(trimmed);
  return id ? { id, source: "sofascore" } : null;
}
