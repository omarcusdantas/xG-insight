import type { LoaderFunctionArgs } from "react-router";
import { fetchShotmap } from "./fetchShotmap";
import { fetchEvent } from "./fetchEvent";
import { fetchMatch365 } from "./scores365/fetchMatch";
import { SOURCE_PARAM, parseSource } from "./sources";
import type { Shot } from "../types/shotmap";
import type { EventInfo } from "../types/event";

export interface MatchData {
  shots: Shot[];
  eventInfo: EventInfo;
}

export async function matchLoader({ params, request }: LoaderFunctionArgs): Promise<MatchData> {
  const id = params.id ?? "";
  const source = parseSource(new URL(request.url).searchParams.get(SOURCE_PARAM));

  if (source === "365scores") return fetchMatch365(id);

  const [shots, eventInfo] = await Promise.all([fetchShotmap(id), fetchEvent(id)]);
  return { shots, eventInfo };
}
