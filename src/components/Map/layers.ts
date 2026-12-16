// Configuration des fonds de carte et des surcouches

export const BASE_LAYER_IDS = ["scan25", "plan", "ortho", "osm"] as const;
export type BaseLayerId = (typeof BASE_LAYER_IDS)[number];

export const OVERLAY_IDS = ["slopes", "shadow"] as const;
export type OverlayId = (typeof OVERLAY_IDS)[number];

export const DEFAULT_BASE_LAYER: BaseLayerId = "scan25";

export interface MapLayer {
  label: string;
  url: string;
  attribution: string;
  maxNativeZoom: number;
}

export interface MapOverlay extends MapLayer {
  description: string;
  defaultOpacity: number;
}

// Clé SCAN (licence IGN spécifique). `ign_scan_ws` = clé générique, à remplacer par une clé perso
const IGN_SCAN_KEY = import.meta.env.VITE_IGN_SCAN_KEY || "ign_scan_ws";

const IGN_ATTRIBUTION =
  '&copy; <a href="https://www.ign.fr/" target="_blank" rel="noreferrer">IGN</a>';
const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';

// Flux WMTS public de la Géoplateforme (sans clé, Licence Etalab 2.0)
function geopfWmts(
  layer: string,
  format: "image/png" | "image/jpeg",
  matrixSet: string,
  style = "normal"
) {
  return (
    "https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0" +
    `&LAYER=${layer}&STYLE=${style}&FORMAT=${format}&TILEMATRIXSET=${matrixSet}` +
    "&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}"
  );
}

export const BASE_LAYERS: Record<BaseLayerId, MapLayer> = {
  scan25: {
    label: "SCAN 25",
    url:
      "https://data.geopf.fr/private/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0" +
      "&LAYER=GEOGRAPHICALGRIDSYSTEMS.MAPS.SCAN25TOUR&STYLE=normal&FORMAT=image/jpeg&TILEMATRIXSET=PM" +
      `&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&apikey=${IGN_SCAN_KEY}`,
    attribution: IGN_ATTRIBUTION,
    maxNativeZoom: 16,
  },
  plan: {
    label: "Plan IGN",
    url: geopfWmts("GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2", "image/png", "PM_0_19"),
    attribution: IGN_ATTRIBUTION,
    maxNativeZoom: 19,
  },
  ortho: {
    label: "Photos",
    url: geopfWmts("ORTHOIMAGERY.ORTHOPHOTOS", "image/jpeg", "PM_0_19"),
    attribution: IGN_ATTRIBUTION,
    maxNativeZoom: 19,
  },
  osm: {
    label: "OSM",
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: OSM_ATTRIBUTION,
    maxNativeZoom: 19,
  },
};

export const OVERLAYS: Record<OverlayId, MapOverlay> = {
  slopes: {
    label: "Pentes",
    description: "Jaune 30° · orange 35° · rouge 40° · violet 45°+",
    url: geopfWmts("GEOGRAPHICALGRIDSYSTEMS.SLOPES.MOUNTAIN", "image/png", "PM_0_17"),
    attribution: IGN_ATTRIBUTION,
    maxNativeZoom: 17,
    defaultOpacity: 0.6,
  },
  shadow: {
    label: "Ombrage du relief",
    description: "Estompage qui fait ressortir le relief",
    url: geopfWmts(
      "ELEVATION.ELEVATIONGRIDCOVERAGE.SHADOW",
      "image/png",
      "PM_0_15",
      "estompage_grayscale"
    ),
    attribution: IGN_ATTRIBUTION,
    maxNativeZoom: 15,
    defaultOpacity: 0.5,
  },
};

// Vignette d'un fond : une tuile fixe (massif des Bornes, zoom 13)
const THUMBNAIL_TILE = { z: 13, x: 4242, y: 2916 };

export function layerThumbnail(id: BaseLayerId) {
  const { z, x, y } = THUMBNAIL_TILE;
  return BASE_LAYERS[id].url
    .replace("{z}", String(z))
    .replace("{x}", String(x))
    .replace("{y}", String(y));
}

// Relief 3D : tuiles d'altitude open data « Terrarium » (AWS Open Data / Mapzen), sans clé
export const TERRAIN_SOURCE = {
  id: "terrain",
  url: "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png",
  attribution:
    'Relief : <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noreferrer">Mapzen / AWS Terrain Tiles</a>',
  maxNativeZoom: 15,
};
