// Utils
import { useEffect } from "react";
import { useLocalStorage } from "@mantine/hooks";
import { parseAsArrayOf, parseAsBoolean, parseAsStringLiteral, useQueryStates } from "nuqs";

// Constants
import {
  BASE_LAYER_IDS,
  BaseLayerId,
  DEFAULT_BASE_LAYER,
  OVERLAY_IDS,
  OVERLAYS,
  OverlayId,
} from "../components/Map/layers";

interface StoredMapLayers {
  base: BaseLayerId;
  overlays: OverlayId[];
  terrain: boolean;
  opacity: Record<OverlayId, number>;
}

const DEFAULT_OPACITY = Object.fromEntries(
  OVERLAY_IDS.map((id) => [id, OVERLAYS[id].defaultOpacity])
) as Record<OverlayId, number>;

const DEFAULT_STORED: StoredMapLayers = {
  base: DEFAULT_BASE_LAYER,
  overlays: [],
  terrain: false,
  opacity: DEFAULT_OPACITY,
};

const queryParsers = {
  layer: parseAsStringLiteral(BASE_LAYER_IDS),
  overlays: parseAsArrayOf(parseAsStringLiteral(OVERLAY_IDS)),
  relief: parseAsBoolean,
};

/**
 * Fond de carte, surcouches et relief 3D.
 * L'URL (?layer=plan&overlays=slopes&relief=true) prime, pour que les liens soient partageables ;
 * sinon on reprend le dernier choix enregistré dans le localStorage.
 */
export function useMapLayers() {
  const [stored, setStored] = useLocalStorage<StoredMapLayers>({
    key: "ign-map-layers",
    defaultValue: DEFAULT_STORED,
    getInitialValueInEffect: false,
  });
  const [query, setQuery] = useQueryStates(queryParsers);

  const base = query.layer ?? stored.base;
  const overlays = query.overlays ?? stored.overlays;
  const terrain = query.relief ?? stored.terrain;
  const opacity = { ...DEFAULT_OPACITY, ...stored.opacity };

  // Un lien partagé devient aussi la préférence locale
  useEffect(() => {
    if (query.layer || query.overlays || query.relief !== null) {
      setStored((prev) => ({ ...prev, base, overlays, terrain }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.layer, query.overlays, query.relief]);

  const update = (next: Partial<Pick<StoredMapLayers, "base" | "overlays" | "terrain">>) => {
    const merged = { base, overlays, terrain, ...next };
    setStored((prev) => ({ ...prev, ...merged }));
    setQuery({
      layer: merged.base,
      overlays: merged.overlays.length ? merged.overlays : null,
      relief: merged.terrain || null,
    });
  };

  return {
    base,
    overlays,
    terrain,
    opacity,
    setBase: (id: BaseLayerId) => {
      update({ base: id });
    },
    toggleOverlay: (id: OverlayId) => {
      update({
        overlays: overlays.includes(id) ? overlays.filter((o) => o !== id) : [...overlays, id],
      });
    },
    setTerrain: (value: boolean) => {
      update({ terrain: value });
    },
    setOpacity: (id: OverlayId, value: number) => {
      setStored((prev) => ({
        ...prev,
        opacity: { ...DEFAULT_OPACITY, ...prev.opacity, [id]: value },
      }));
    },
  };
}

export type MapLayersState = ReturnType<typeof useMapLayers>;
