// Utils
import { useEffect } from "react";
import { useMap } from "react-map-gl/maplibre";

// Types / Interfaces
import { PlaceSuggestion } from "../../../api/geocoding/geocoding";

interface FlyToProps {
  target: PlaceSuggestion | null;
}

// Zoom plus large pour une commune, plus serré pour un lieu précis (sommet, lac, col…)
const getZoomForPlace = (place: PlaceSuggestion): number => {
  const kind = place.kind?.toLowerCase() ?? "";

  if (/commune|ville|capitale|préfecture|prefecture|chef-lieu/.test(kind)) {
    return 13;
  }
  return 15;
};

// Déplace la carte vers le lieu choisi. Le "moveend" de la carte met ensuite à jour
// la bbox dans l'URL, ce qui recharge la liste des trails.
function FlyTo({ target }: FlyToProps) {
  const { current: map } = useMap();

  useEffect(() => {
    if (target && map) {
      map.flyTo({
        center: [target.lng, target.lat],
        zoom: getZoomForPlace(target),
        duration: 1000,
      });
    }
  }, [map, target]);

  return null;
}

export default FlyTo;
