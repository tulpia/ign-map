// Utils
import { keepPreviousData } from "@tanstack/react-query";

// Requests
import { searchPlaces } from "./geocoding.service";

// Interfaces
import { PlaceSearchBias } from "./geocoding";

export const PLACE_SEARCH_MIN_LENGTH = 3;

// READ
export const placesQuery = (text: string, bias?: PlaceSearchBias | null) => {
  const query = text.trim();
  // On arrondit le point de référence pour ne pas invalider le cache à chaque déplacement de la carte
  const roundedBias = bias
    ? { lat: Math.round(bias.lat * 10) / 10, lng: Math.round(bias.lng * 10) / 10 }
    : null;

  return {
    queryKey: ["geocoding.places", query.toLowerCase(), roundedBias] as const,
    queryFn: ({ signal }: { signal: AbortSignal }) => searchPlaces(query, roundedBias, signal),
    enabled: query.length >= PLACE_SEARCH_MIN_LENGTH,
    placeholderData: keepPreviousData,
    staleTime: 1000 * 60 * 60, // 1 heure, les lieux ne changent pas
    retry: false,
  };
};
