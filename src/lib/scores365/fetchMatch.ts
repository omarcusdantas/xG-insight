import type { EventInfo, MatchStatusType } from "../../types/event";
import type { Shot, ShotType } from "../../types/shotmap";
import { get365 } from "./api";
import type { Scores365ChartEvent, Scores365Game, Scores365GameResponse } from "./types";

// 365Scores identifies shot outcomes by id; names are localized so they can't be relied upon.
const OUTCOME_TO_SHOT_TYPE: Record<number, ShotType> = {
  0: "goal",
  1: "miss",
  2: "save",
  3: "post",
  4: "block",
};

const STATUS_GROUP_LIVE = 3;
const STATUS_GROUP_FINISHED = 4;
const POSTPONED_PATTERN = /postpon|adiad|cancel|suspen|abandon/i;

export function mapStatus(
  game: Pick<Scores365Game, "statusGroup" | "statusText">
): MatchStatusType {
  if (POSTPONED_PATTERN.test(game.statusText)) return "postponed";
  if (game.statusGroup === STATUS_GROUP_LIVE) return "inprogress";
  if (game.statusGroup === STATUS_GROUP_FINISHED) return "finished";
  return "notstarted";
}

export function toTimestamp(startTime: string): number {
  return Math.floor(Date.parse(startTime) / 1000);
}

/** "10'" -> { time: 10 }, "90 + 3'" -> { time: 90, addedTime: 3 }, "Penalty 2" -> null */
function parseTime(raw: string): { time: number; addedTime?: number } | null {
  const match = raw.match(/^(\d+)(?:\s*\+\s*(\d+))?/);
  if (!match) return null;
  const time = Number(match[1]);
  return match[2] ? { time, addedTime: Number(match[2]) } : { time };
}

function toShot(
  event: Scores365ChartEvent,
  index: number,
  playerNames: Map<number, { name: string; shortName?: string }>
): Shot | null {
  const parsedTime = parseTime(event.time);
  if (!parsedTime) return null; // penalty shootout kicks aren't part of the match xG
  // Own goals have no xG, and `competitorNum` points at the scorer's own team, not the
  // team credited with the goal. There is no chance to model, so they're left out.
  if (!event.xg) return null;

  const shotType = OUTCOME_TO_SHOT_TYPE[event.outcome?.id ?? 1] ?? "miss";
  const player = playerNames.get(event.playerId);

  return {
    id: index,
    ...parsedTime,
    isHome: event.competitorNum === 1,
    shotType,
    xg: Number.parseFloat(event.xg) || 0,
    xgot: Number.parseFloat(event.xgot ?? "") || 0,
    player: {
      id: event.playerId,
      name: player?.name ?? "—",
      shortName: player?.shortName,
    },
  };
}

export async function fetchMatch365(id: string): Promise<{ shots: Shot[]; eventInfo: EventInfo }> {
  const { game } = await get365<Scores365GameResponse>("game", { gameId: id });

  const playerNames = new Map((game.members ?? []).map((m) => [m.id, m]));
  const shots = (game.chartEvents?.events ?? [])
    .map((event, index) => toShot(event, index, playerNames))
    .filter((shot): shot is Shot => shot !== null);

  const eventInfo: EventInfo = {
    homeTeamName: game.homeCompetitor.name,
    awayTeamName: game.awayCompetitor.name,
    homeScore: game.homeCompetitor.score ?? 0,
    awayScore: game.awayCompetitor.score ?? 0,
    status: mapStatus(game),
    startTimestamp: toTimestamp(game.startTime),
    tournamentName: game.competitionDisplayName,
  };

  return { shots, eventInfo };
}
