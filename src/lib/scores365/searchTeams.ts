import type { TeamSearchResult } from "../../types/teamSearch";
import { get365 } from "./api";
import type { Scores365Competitor, Scores365SearchResponse } from "./types";

const FOOTBALL_SPORT_ID = 1;
const NATIONAL_TEAM_TYPE = 2;
const FEMALE_GENDER = 2;
const JUNIOR_PATTERN = /\bu\s*\d{1,2}\b/i;
const YOUTH_SLUG_PATTERN = /youth/i;

export async function searchTeams365(query: string): Promise<TeamSearchResult[]> {
  const data = await get365<Scores365SearchResponse>("search", { query });
  const countries = new Map((data.countries ?? []).map((c) => [c.id, c.name]));

  return (data.competitors ?? []).filter(isFootballSeniorTeam).map((team) => ({
    entity: {
      id: team.id,
      name: team.name,
      national: team.type === NATIONAL_TEAM_TYPE,
      gender: team.gender === FEMALE_GENDER ? "F" : "M",
      sport: { slug: "football" },
      country: { name: countries.get(team.countryId ?? -1) ?? "" },
    },
  }));
}

function isFootballSeniorTeam(team: Scores365Competitor): boolean {
  if (team.sportId !== FOOTBALL_SPORT_ID) return false;
  if (JUNIOR_PATTERN.test(team.name)) return false;
  if (YOUTH_SLUG_PATTERN.test(team.nameForURL ?? "")) return false;
  return true;
}
