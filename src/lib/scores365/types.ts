export interface Scores365Competitor {
  id: number;
  name: string;
  score?: number;
  countryId?: number;
  nameForURL?: string;
  gender?: number;
  type?: number;
  sportId?: number;
}

export interface Scores365ChartEvent {
  /** Absent on own goals. */
  xg?: string;
  xgot?: string;
  /** "10'", "90 + 3'" or "Penalty 2" (penalty shootout) */
  time: string;
  competitorNum: 1 | 2;
  playerId: number;
  outcome?: { id: number; name: string };
}

export interface Scores365Game {
  id: number;
  startTime: string;
  statusGroup: number;
  statusText: string;
  competitionDisplayName: string;
  hasStats?: boolean;
  hasShotChart?: boolean;
  homeCompetitor: Scores365Competitor;
  awayCompetitor: Scores365Competitor;
  members?: Array<{ id: number; name: string; shortName?: string }>;
  chartEvents?: { events?: Scores365ChartEvent[] };
}

export interface Scores365GameResponse {
  game: Scores365Game;
}

export interface Scores365GamesResponse {
  games?: Scores365Game[];
}

export interface Scores365SearchResponse {
  countries?: Array<{ id: number; name: string }>;
  competitors?: Scores365Competitor[];
}
