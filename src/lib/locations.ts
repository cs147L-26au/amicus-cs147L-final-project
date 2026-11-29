import { COUNTIES } from "@/data/caseOptions";

// US Census Bureau TIGERweb.
const BASE_URL =
  "https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/State_County/MapServer";
const TIMEOUT_MS = 10000;

export type StateOption = { name: string; fips: string };

// What every loader returns. offline = true means we used the built-in backup list.
export type LoadResult<T> = { items: T; offline: boolean };
type ArcGisResponse<T> = {
  features?: { attributes: T }[];
  error?: { message: string };
};

// Backup lists for when there's no internet (same options you had from Figma).
const FALLBACK_STATES: StateOption[] = [
  { name: "Arizona", fips: "04" },
  { name: "California", fips: "06" },
  { name: "Nevada", fips: "32" },
  { name: "Oregon", fips: "41" },
  { name: "Washington", fips: "53" },
];
const FALLBACK_COUNTIES: Record<string, string[]> = { "06": COUNTIES };

// Results are kept in memory so reopening the screen doesn't refetch.
let statesCache: StateOption[] | null = null;
const countiesCache: Record<string, string[]> = {};

// Builds the query URL by hand (React Native's URLSearchParams is incomplete).
async function queryLayer<T>(
  layer: number,
  where: string,
  outFields: string,
): Promise<T[]> {
  const params: Record<string, string> = {
    where,
    outFields,
    returnGeometry: "false",
    orderByFields: "NAME",
    f: "json",
  };
  const queryString = Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");

  // Give up after 10 seconds so the spinner never hangs forever.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(`${BASE_URL}/${layer}/query?${queryString}`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const json = (await response.json()) as ArcGisResponse<T>;
    if (json.error || !json.features) {
      throw new Error(json.error?.message ?? "No data returned");
    }
    return json.features.map((feature) => feature.attributes);
  } finally {
    clearTimeout(timer);
  }
}

export async function loadStates(): Promise<LoadResult<StateOption[]>> {
  if (statesCache) return { items: statesCache, offline: false };
  try {
    const rows = await queryLayer<{ NAME: string; STATE: string }>(
      0,
      "1=1",
      "NAME,STATE",
    );
    // FIPS 01–56 = the 50 states + DC. Higher codes are territories.
    const states = rows
      .filter((row) => row.STATE <= "56")
      .map((row) => ({ name: row.NAME, fips: row.STATE }));
    statesCache = states;
    return { items: states, offline: false };
  } catch (error) {
    console.warn("Could not load states, using backup list", error);
    return { items: FALLBACK_STATES, offline: true };
  }
}

export async function loadCounties(
  stateFips: string,
): Promise<LoadResult<string[]>> {
  if (countiesCache[stateFips])
    return { items: countiesCache[stateFips], offline: false };
  // FIPS is always two digits; checking keeps the query safe.
  if (!/^\d{2}$/.test(stateFips)) return { items: [], offline: true };
  try {
    const rows = await queryLayer<{ NAME: string }>(
      1,
      `STATE='${stateFips}'`,
      "NAME",
    );
    const counties = rows.map((row) => row.NAME);
    countiesCache[stateFips] = counties;
    return { items: counties, offline: false };
  } catch (error) {
    console.warn("Could not load counties, using backup list", error);
    return { items: FALLBACK_COUNTIES[stateFips] ?? [], offline: true };
  }
}
