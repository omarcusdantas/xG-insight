import type { TeamEvent, TeamLastEventsResponse } from "../types/teamLastEvents";
import { fetchTeamLastEvents365 } from "./scores365/fetchTeamLastEvents";
import { DEFAULT_SOURCE, type Source } from "./sources";

export async function fetchTeamLastEvents(
  teamId: number,
  source: Source = DEFAULT_SOURCE
): Promise<TeamEvent[]> {
  if (source === "365scores") return fetchTeamLastEvents365(teamId);

  const url = `https://www.sofascore.com/api/v1/team/${teamId}/events/last/0`;
  const res = await fetch(url, { referrerPolicy: "no-referrer" });

  if (!res.ok) {
    throw new Response("Failed to load team last events", { status: res.status });
  }

  const data = (await res.json()) as TeamLastEventsResponse;
  return (data.events ?? []).filter((event) => event.hasXg).reverse();
}
