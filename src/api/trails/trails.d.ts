// Interfaces
import { Avis } from "../avis/avis";
import {
  FastpackSleepType,
  TrailDeniveleBucket,
  TrailDistanceBucket,
  TrailTechnicity,
} from "./trails.enums";

export interface TrailStats {
  denivele: number;
  // Calculés depuis le GPX ; null sur les anciens trails tant que trails:refresh-stats n'a pas tourné
  denivele_negatif: number | null;
  altitude_min: number | null;
  altitude_max: number | null;
  // Départ et arrivée à moins de 200 m
  is_loop: boolean | null;
  latitude: number;
  longitude: number;
  technicity: TrailTechnicity;
  distance: number;
  time_to_complete: number | null;
  // km + D+ / 100
  km_effort: number;
  denivele_per_km: number | null;
  // minutes : temps saisi, sinon estimé depuis le km-effort
  estimated_time: number;
}

export interface TrailRaceCutoff {
  km: number;
  name: string;
  time: string;
}

export interface TrailRaceAidStation {
  km: number;
  name: string;
  type: "eau" | "complet";
}

export interface TrailRace {
  start_at: string;
  end_at: string | null;
  url: string | null;
  cutoffs: TrailRaceCutoff[];
  aid_stations: TrailRaceAidStation[];
}

export interface TrailStage {
  name: string;
  end_km: number;
  sleep_type: FastpackSleepType | null;
}

// Commune et département du point de départ (géocodage inverse IGN), null si introuvable
export interface TrailLocation {
  city: string | null;
  department: string | null;
}

// Nombre d'avis par note
export type AvisDistribution = Record<"1" | "2" | "3" | "4" | "5", number>;

export interface Trail {
  id: number;
  user_id: number;
  title: string;
  description: string;
  trace: string;
  images: Array<string>;
  location: TrailLocation;
  stats: TrailStats;
  is_race: boolean;
  race: TrailRace | null;
  is_fastpack: boolean;
  stages: TrailStage[] | null;
  /** Only on the detail endpoint, or on the list with `include=avis`. */
  avis?: Avis[];
  avis_count: number;
  /** Only when `avis` is loaded (detail endpoint). */
  avis_distribution?: AvisDistribution;
  /** Average note, rounded to 1 decimal; null when there is no review. */
  avis_note: number | null;
}

export interface TrailCreate {
  title: string;
  description: string;
  time_to_complete: number | null;
  technicity: TrailTechnicity;
  is_race: boolean;
  // valeur d'un <input type="datetime-local"> : "YYYY-MM-DDTHH:mm"
  race_start_at: string;
  race_end_at: string;
  race_url: string;
  is_fastpack: boolean;
  stages: TrailStage[];
  trace: File;
  images: File[];
}

export interface TrailMapBbox {
  lat_min: number;
  lng_min: number;
  lat_max: number;
  lng_max: number;
}

export interface TrailMapFilters {
  technicity?: TrailTechnicity[] | null;
  distance?: TrailDistanceBucket[] | null;
  denivele?: TrailDeniveleBucket[] | null;
  race?: boolean | null;
  race_from?: string | null;
  race_to?: string | null;
}

// GET /trails/{id}/geojson : tracé simplifié (≤ 2 000 points) pour la carte et le profil
export interface TrailGeojson {
  type: "Feature";
  geometry: {
    type: "LineString";
    // [lng, lat, altitude] ; altitude null si le GPX n'en a pas
    coordinates: Array<[number, number, number | null]>;
  };
  properties: {
    // Distance cumulée en km, une par point
    distances: number[];
  };
}
