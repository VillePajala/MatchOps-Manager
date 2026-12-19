import places from "./places.json";

/**
 * Areas (alueet) group the maakunnat for a coarse "Itä-Suomi"-style filter. This grouping is our
 * own (there is no single official one); change it here only.
 */
export const AREAS = {
  etela: { label: "Etelä-Suomi", regions: ["Uusimaa", "Kymenlaakso", "Etelä-Karjala", "Päijät-Häme", "Kanta-Häme"] },
  lansi: { label: "Länsi-Suomi", regions: ["Varsinais-Suomi", "Satakunta", "Pirkanmaa", "Pohjanmaa", "Etelä-Pohjanmaa", "Ahvenanmaa"] },
  ita: { label: "Itä-Suomi", regions: ["Keski-Suomi", "Etelä-Savo", "Pohjois-Savo", "Pohjois-Karjala", "Kainuu"] },
  pohjoinen: { label: "Pohjois-Suomi", regions: ["Pohjois-Pohjanmaa", "Keski-Pohjanmaa", "Lappi"] },
} as const;

export type AreaId = keyof typeof AREAS;

export function isAreaId(s: string | null | undefined): s is AreaId {
  return !!s && s in AREAS;
}

export function areaOf(region: string | null): AreaId | null {
  if (!region) return null;
  for (const [id, a] of Object.entries(AREAS)) if ((a.regions as readonly string[]).includes(region)) return id as AreaId;
  return null;
}

const PLACES = places as unknown as Record<string, [number, number]>;

/** Town names for the home-town picker, Finnish alphabetical order. */
export const PLACE_NAMES = Object.keys(PLACES);

/** Coordinates of a town; tolerates the "Maarianhamina (Mariehamn)" form used in the data. */
export function coordsOf(city: string | null): [number, number] | null {
  if (!city) return null;
  return PLACES[city] ?? PLACES[city.replace(/\s*\(.*\)$/, "")] ?? null;
}

/** Straight-line distance in whole km (haversine). */
export function distanceKm(a: [number, number], b: [number, number]): number {
  const rad = Math.PI / 180;
  const dLat = (b[0] - a[0]) * rad;
  const dLon = (b[1] - a[1]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * rad) * Math.cos(b[0] * rad) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

/** Distance from a home town to a tournament city, or null if either is unknown. */
export function kmBetween(home: string | undefined, city: string | null): number | null {
  const a = home ? coordsOf(home) : null;
  const b = coordsOf(city);
  return a && b ? distanceKm(a, b) : null;
}
