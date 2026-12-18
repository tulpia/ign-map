// Utils (external libraries, hooks, constants)
import { ReactNode, useEffect, useRef } from "react";
import MapGL, {
  AttributionControl,
  Layer,
  MapLayerMouseEvent,
  MapRef,
  NavigationControl,
  Source,
  ViewStateChangeEvent,
} from "react-map-gl/maplibre";
import type { PaddingOptions, StyleSpecification } from "maplibre-gl";
import { BASE_LAYERS, OVERLAY_IDS, OVERLAYS, TERRAIN_SOURCE } from "./layers";

// Components
import LayerSwitcher from "./LayerSwitcher";

// Hooks
import { useMapLayers } from "../../hooks/useMapLayers";

// Assets
import "./styles.css";

export type MapBounds = [[number, number], [number, number]]; // [[lngMin, latMin], [lngMax, latMax]]

interface MapProps {
  children?: ReactNode;
  style?: React.CSSProperties;
  bounds?: MapBounds;
  onMoveEnd?: (bounds: MapBounds) => void;
  // Marge autour de `bounds` au premier affichage (ex. pour laisser la place au profil)
  boundsPadding?: number | PaddingOptions;
  // Carte dans une page qui défile : un doigt fait défiler la page, deux doigts (ou Ctrl + molette)
  // déplacent / zooment la carte
  cooperativeGestures?: boolean;
  onMouseMove?: (event: MapLayerMouseEvent) => void;
  onMouseLeave?: (event: MapLayerMouseEvent) => void;
  // Contenu posé sur la carte (hors du canvas : ses événements ne remontent pas à la carte)
  overlay?: ReactNode;
  // Hauteur réservée en bas de la carte (ex. profil en surimpression) : le sélecteur de calques
  // et l'attribution remontent d'autant, en px
  bottomInset?: number;
}

// Style vide : les fonds et surcouches sont ajoutés comme <Source> / <Layer>
const EMPTY_STYLE: StyleSpecification = { version: 8, sources: {}, layers: [] };

// Messages des gestes coopératifs, en français
const COOPERATIVE_LOCALE = {
  "CooperativeGesturesHandler.WindowsHelpText": "Ctrl + molette pour zoomer sur la carte",
  "CooperativeGesturesHandler.MacHelpText": "⌘ + molette pour zoomer sur la carte",
  "CooperativeGesturesHandler.MobileHelpText": "Deux doigts pour déplacer la carte",
};

const TERRAIN_PITCH = 60;
const TERRAIN_EXAGGERATION = 1.3;

function Map({
  children,
  style,
  bounds,
  onMoveEnd,
  boundsPadding,
  cooperativeGestures,
  onMouseMove,
  onMouseLeave,
  overlay,
  bottomInset,
}: MapProps) {
  const mapRef = useRef<MapRef>(null);
  const layers = useMapLayers();
  const base = BASE_LAYERS[layers.base];

  // Bascule 2D / 3D : on incline la vue quand le relief est actif
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      pitch: layers.terrain ? TERRAIN_PITCH : 0,
      bearing: layers.terrain ? map.getBearing() : 0,
    });
  }, [layers.terrain]);

  const handleMoveEnd = (event: ViewStateChangeEvent) => {
    if (!onMoveEnd) return;
    const b = event.target.getBounds();
    onMoveEnd([
      [b.getWest(), b.getSouth()],
      [b.getEast(), b.getNorth()],
    ]);
  };

  return (
    <div
      className="ignMap"
      style={
        {
          position: "relative",
          height: "100%",
          width: "100%",
          "--map-bottom-inset": `${String(bottomInset ?? 0)}px`,
          ...style,
        } as React.CSSProperties
      }
    >
      <MapGL
        ref={mapRef}
        initialViewState={
          bounds
            ? { bounds, fitBoundsOptions: { padding: boundsPadding } }
            : { longitude: 6.43, latitude: 45.97, zoom: 13 }
        }
        mapStyle={EMPTY_STYLE}
        style={{ height: "100%", width: "100%" }}
        scrollZoom={Boolean(cooperativeGestures)}
        cooperativeGestures={cooperativeGestures}
        locale={cooperativeGestures ? COOPERATIVE_LOCALE : undefined}
        maxZoom={18}
        maxPitch={75}
        attributionControl={false}
        terrain={
          layers.terrain
            ? { source: TERRAIN_SOURCE.id, exaggeration: TERRAIN_EXAGGERATION }
            : undefined
        }
        onMoveEnd={handleMoveEnd}
        onMouseMove={onMouseMove}
        onMouseLeave={onMouseLeave}
      >
        {/* Surcouches, toujours montées (masquées si inactives) pour garder l'ordre des calques */}
        {OVERLAY_IDS.map((id) => (
          <Source
            key={id}
            id={`overlay-${id}`}
            type="raster"
            tiles={[OVERLAYS[id].url]}
            tileSize={256}
            maxzoom={OVERLAYS[id].maxNativeZoom}
            attribution={OVERLAYS[id].attribution}
          >
            <Layer
              id={`overlay-${id}`}
              type="raster"
              layout={{ visibility: layers.overlays.includes(id) ? "visible" : "none" }}
              paint={{ "raster-opacity": layers.opacity[id] }}
            />
          </Source>
        ))}

        {/* Fond de carte, placé sous la première surcouche */}
        <Source
          key={layers.base}
          id={`base-${layers.base}`}
          type="raster"
          tiles={[base.url]}
          tileSize={256}
          maxzoom={base.maxNativeZoom}
          attribution={base.attribution}
        >
          <Layer id={`base-${layers.base}`} type="raster" beforeId={`overlay-${OVERLAY_IDS[0]}`} />
        </Source>

        <Source
          id={TERRAIN_SOURCE.id}
          type="raster-dem"
          tiles={[TERRAIN_SOURCE.url]}
          tileSize={256}
          maxzoom={TERRAIN_SOURCE.maxNativeZoom}
          encoding="terrarium"
          attribution={TERRAIN_SOURCE.attribution}
        />

        <NavigationControl position="top-left" visualizePitch />
        <AttributionControl position="bottom-left" compact />
        {children}
      </MapGL>

      {overlay}
      <LayerSwitcher layers={layers} bottomOffset={bottomInset} />
    </div>
  );
}

Map.defaultProps = {
  children: null,
  style: {},
  bounds: undefined,
  onMoveEnd: undefined,
  boundsPadding: undefined,
  cooperativeGestures: false,
  onMouseMove: undefined,
  onMouseLeave: undefined,
  overlay: null,
  bottomInset: 0,
};

export default Map;
