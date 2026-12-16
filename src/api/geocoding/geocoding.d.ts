// Résultat brut renvoyé par l'API Autocomplétion de la Géoplateforme IGN
// https://data.geopf.fr/geocodage/completion
export interface IgnCompletionResult {
  // L'API renvoie le type de résultat dans "country" (PositionOfInterest / StreetAddress)
  country: string;
  fulltext: string;
  x: number; // longitude
  y: number; // latitude
  kind?: string;
  city?: string;
  zipcode?: string;
  classification?: number;
}

export interface IgnCompletionResponse {
  status: string;
  results?: IgnCompletionResult[];
}

// Suggestion normalisée pour l'autocomplete de recherche.
// "source" permettra d'ajouter plus tard les trails venant du backend.
export interface PlaceSuggestion {
  source: "ign";
  id: string;
  label: string;
  kind: string | null;
  city: string | null;
  zipcode: string | null;
  lat: number;
  lng: number;
}

export interface PlaceSearchBias {
  lat: number;
  lng: number;
}
