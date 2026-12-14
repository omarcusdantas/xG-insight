export type ShotType = "goal" | "save" | "miss" | "block" | "post";

interface Player {
  name: string;
  id: number;
  shortName?: string;
}

export interface Shot {
  id: number;
  time: number;
  /** Stoppage-time minutes, e.g. 3 for 90+3'. */
  addedTime?: number;
  isHome: boolean;
  shotType: ShotType;
  xg: number;
  xgot: number;
  player: Player;
}

/** A shot as returned by the Sofascore shotmap endpoint (only the fields we read). */
export interface SofascoreShot {
  id: number;
  time: number;
  addedTime?: number;
  isHome: boolean;
  shotType: string;
  /** "regular", "penalty", "shootout", ... */
  situation?: string;
  /** "regular", "penalty" or "own". */
  goalType?: string;
  xg?: number;
  xgot?: number;
  player: Player;
}

export interface ShotmapResponse {
  shotmap: SofascoreShot[];
}

export type Team = "home" | "away";
