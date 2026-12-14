import type { TeamSearchResponse, TeamSearchResult } from "../types/teamSearch";
import { searchTeams365 } from "./scores365/searchTeams";
import { DEFAULT_SOURCE, type Source } from "./sources";

const FOOTBALL_SLUG = "football";
const JUNIOR_PATTERN = /\bu\s*\d{1,2}\b/i;

export async function searchTeams(
  query: string,
  source: Source = DEFAULT_SOURCE
): Promise<TeamSearchResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  if (source === "365scores") return searchTeams365(trimmed);

  const url = `https://www.sofascore.com/api/v1/search/teams?q=${encodeURIComponent(
    trimmed
  )}&page=0`;
  const res = await fetch(url, { referrerPolicy: "no-referrer" });

  if (!res.ok) {
    throw new Response("Failed to search teams", { status: res.status });
  }

  const data = (await res.json()) as TeamSearchResponse;
  return (data.results ?? []).filter(isFootballSeniorTeam);
}

function isFootballSeniorTeam(result: TeamSearchResult): boolean {
  const team = result.entity;
  if (team.sport?.slug !== FOOTBALL_SLUG) return false;
  if (JUNIOR_PATTERN.test(team.name)) return false;
  return true;
}
