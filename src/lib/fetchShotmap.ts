import type { Shot, ShotType, ShotmapResponse, SofascoreShot } from "../types/shotmap";

const SHOT_TYPES: Record<string, ShotType> = {
  goal: "goal",
  save: "save",
  miss: "miss",
  block: "block",
  post: "post",
  // A shot cleared off the line by a defender is still a blocked shot.
  "blocked-off-line": "block",
};

function toShot(raw: SofascoreShot): Shot | null {
  // Penalty-shootout kicks come with a flat ~0.79 xG and fake minutes (95', 96', ...);
  // they aren't part of the match and would add ~7-9 phantom xG.
  if (raw.situation === "shootout") return null;
  // Own goals have no xG (the field is absent): there is no chance to model.
  if (raw.goalType === "own" || raw.xg == null) return null;

  return {
    id: raw.id,
    time: raw.time,
    addedTime: raw.addedTime || undefined,
    isHome: raw.isHome,
    shotType: SHOT_TYPES[raw.shotType] ?? "miss",
    xg: raw.xg,
    xgot: raw.xgot ?? 0,
    player: raw.player,
  };
}

export async function fetchShotmap(id: string): Promise<Shot[]> {
  const url = `https://www.sofascore.com/api/v1/event/${encodeURIComponent(id)}/shotmap`;
  const res = await fetch(url, {
    referrerPolicy: "no-referrer",
  });

  if (!res.ok) {
    throw new Response("Failed to load shotmap", { status: res.status });
  }

  const data = (await res.json()) as ShotmapResponse;
  return data.shotmap.map(toShot).filter((shot): shot is Shot => shot !== null);
}
