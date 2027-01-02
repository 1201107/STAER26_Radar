export interface AirportRef {
  code: string;
  name: string;
}

export interface Aircraft {
  hex: string;
  flight: string | null;
  lat: number | null;
  lon: number | null;
  altitude: number | null;
  speed: number | null;
  track: number | null;
  vert_rate: number | null;
  squawk: string | null;
  category: string | null;
  seen: number | null;
  seen_pos: number | null;
  source: "local" | "adsblol" | "both";
  military?: boolean;
  airline: string | null;
  country: string | null;
  origin: AirportRef | null;
  destination: AirportRef | null;
  looked_up: boolean;
}

export interface Pin {
  lat: number;
  lon: number;
}

export interface AircraftPosition {
  lat: number;
  lon: number;
  altitude: number | null;
  speed: number | null;
  track: number | null;
  vert_rate: number | null;
  timestamp: string;
}

export interface AircraftSnapshot {
  aircraft: Aircraft[];
  history: Record<string, AircraftPosition[]>;
  last_updated: string | null;
  last_error: string | null;
  external_error: string | null;
  external_status: ExternalStatus | null;
}

export interface AircraftMetadata {
  type?: string;
  icao_type?: string;
  manufacturer?: string;
  registration?: string;
  registered_owner?: string;
  owner_country?: string;
  url_photo?: string;
  url_photo_thumbnail?: string;
}


export interface Airport {
  name?: string;
  iata_code?: string;
  icao_code?: string;
  municipality?: string;
  country_name?: string;
  country_iso_name?: string;
  elevation?: number;
  latitude?: number;
  longitude?: number;
}

export interface FlightRoute {
  callsign?: string;
  callsign_icao?: string;
  callsign_iata?: string;

  airline?: {
    name?: string;
    icao?: string;
    iata?: string;
    country?: string;
    country_iso?: string;
    callsign?: string | null;
  };

  origin?: Airport;
  destination?: Airport;
}

export interface ExternalStatus {
  error: string | null;
  retry_in: number | null; // seconds
  requests: number; // since the server started
  interval: number; // seconds
}
