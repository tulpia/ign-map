// Interfaces
import { Avis } from "../avis/avis";
import { TrailDifficulty } from "./trails.enums";

export interface TrailStats {
  denivele: number;
  latitude: number;
  longitude: number;
  difficulty: TrailDifficulty;
  distance: number;
  time_to_complete: number;
}

export interface Trail {
  id: number;
  user_id: number;
  title: string;
  description: string;
  trace: string;
  images: Array<string>;
  stats: TrailStats;
  /** Only on the detail endpoint, or on the list with `include=avis`. */
  avis?: Avis[];
  avis_count: number;
  /** Average note, rounded to 1 decimal; null when there is no review. */
  avis_note: number | null;
  created_at: string;
  updated_at: string;
}

export interface TrailCreate {
  title: string;
  description: string;
  time_to_complete: number;
  difficulty: TrailDifficulty;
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
  difficulty?: TrailDifficulty | null;
}
