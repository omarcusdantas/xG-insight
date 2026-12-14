import type { TeamEvent } from "../../types/teamLastEvents";
import { get365 } from "./api";
import { mapStatus, toTimestamp } from "./fetchMatch";
import type { Scores365GamesResponse } from "./types";

export async function fetchTeamLastEvents365(teamId: number): Promise<TeamEvent[]> {
  const data = await get365<Scores365GamesResponse>("games/results", { competitors: teamId });

  // Results come newest-first. Only finished games with stats have a shot chart.
  return (data.games ?? [])
    .filter((game) => game.hasStats && mapStatus(game) === "finished")
    .map((game) => ({
      id: game.id,
      startTimestamp: toTimestamp(game.startTime),
      homeTeam: { id: game.homeCompetitor.id, name: game.homeCompetitor.name },
      awayTeam: { id: game.awayCompetitor.id, name: game.awayCompetitor.name },
      tournament: {
        name: game.competitionDisplayName,
        uniqueTournament: { name: game.competitionDisplayName },
      },
      hasXg: true,
    }));
}
