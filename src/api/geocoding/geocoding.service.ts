// Utils
import Axios from "axios";

// Interfaces
import { IgnCompletionResponse, PlaceSearchBias, PlaceSuggestion } from "./geocoding";

// Service public et sans clé de l'IGN, limité à 10 requêtes / seconde / IP.
// Il est appelé directement depuis le navigateur : chaque utilisateur a donc son propre quota.
const IGN_COMPLETION_URL = "https://data.geopf.fr/geocodage/completion/";

export const PLACE_SEARCH_MAX_RESULTS = 10;

export const searchPlaces = async (
  text: string,
  bias?: PlaceSearchBias | null,
  signal?: AbortSignal
): Promise<PlaceSuggestion[]> => {
  const params: Record<string, string | number> = {
    text,
    type: "PositionOfInterest",
    maximumResponses: PLACE_SEARCH_MAX_RESULTS,
  };

  if (bias) {
    params.lonlat = `${String(bias.lng)},${String(bias.lat)}`;
  }

  const { data } = await Axios.get<IgnCompletionResponse>(IGN_COMPLETION_URL, {
    params,
    signal,
  });

  return (data.results ?? [])
    .filter((result) => Number.isFinite(result.x) && Number.isFinite(result.y))
    .map((result) => ({
      source: "ign" as const,
      id: `ign:${result.fulltext}:${String(result.x)},${String(result.y)}`,
      label: result.fulltext,
      kind: result.kind ?? null,
      city: result.city ?? null,
      zipcode: result.zipcode ?? null,
      lat: result.y,
      lng: result.x,
    }));
};
