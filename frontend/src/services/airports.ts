export interface RunwayEnd {
  ident: string;
  lat: number | null;
  lon: number | null;
  elevation: number | null; // ft
  heading: number | null; // degrees true
  displaced: number | null; // ft
}

export interface Runway {
  length: number | null; // ft
  width: number | null; // ft
  surface: string;
  lighted: boolean;
  closed: boolean;
  ends: [RunwayEnd, RunwayEnd];
}

export interface AirportData {
  icao: string;
  iata: string | null;
  name: string;
  municipality: string;
  country: string;
  lat: number;
  lon: number;
  elevation: number | null; // ft
  website: string | null;
  wikipedia: string | null;
  alternatives: { icao: string; name: string; distance: number; runway: number | null }[];
  runways: Runway[];
  frequencies: { type: string; description: string; mhz: number | null }[];
  navaids: { ident: string; name: string; type: string; khz: number | null }[];
}

export interface Metar {
  rawOb?: string;
  obsTime?: number;
  wdir?: number | string | null; // degrees true, or "VRB"
  wspd?: number | null; // kt
  wgst?: number | null;
  visib?: number | string | null; // statute miles
  altim?: number | null; // hPa
  temp?: number | null;
  dewp?: number | null;
  wxString?: string | null;
  fltCat?: string;
  clouds?: { cover: string; base?: number | null }[];
}

export interface Weather {
  metar: Metar | null;
  taf: string | null;
}

async function get<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(response.status === 404 ? "Airport not found" : "Could not load the data");
  }
  return response.json();
}

export const getAirport = (code: string, signal: AbortSignal) =>
  get<AirportData>(`/api/airports/${encodeURIComponent(code)}`, signal);

export const getWeather = (code: string, signal: AbortSignal) =>
  get<Weather>(`/api/airports/${encodeURIComponent(code)}/weather`, signal);

export const airportLink = (code: string, type?: string) =>
  `/airport.html?${new URLSearchParams(type ? { code, type } : { code })}`;
