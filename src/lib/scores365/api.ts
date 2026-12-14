import i18n from "i18next";

const BASE_URL = "https://webws.365scores.com/web";
const APP_TYPE_ID = "5";

function langId(): string {
  return i18n.language?.toLowerCase().startsWith("pt") ? "31" : "1";
}

export async function get365<T>(
  path: string,
  params: Record<string, string | number> = {}
): Promise<T> {
  const query = new URLSearchParams({
    appTypeId: APP_TYPE_ID,
    langId: langId(),
    ...Object.fromEntries(Object.entries(params).map(([k, v]) => [k, String(v)])),
  });
  const res = await fetch(`${BASE_URL}/${path}/?${query}`, { referrerPolicy: "no-referrer" });

  if (!res.ok) {
    throw new Response(`Failed to load 365Scores ${path}`, { status: res.status });
  }

  return (await res.json()) as T;
}
