// Utils
import { useEffect, useMemo, useState } from "react";
import { Layer, Source, useMap } from "react-map-gl/maplibre";
import { TracePoint } from "../../../../utils/geojson";

interface TraceLayersProps {
  points: TracePoint[];
  // Portion du tracé mise en avant (montée survolée), en index de points
  highlight: [number, number] | null;
}

const ARROW_IMAGE = "trail-direction-arrow";
const TRACE_COLOR = "#e30613";

// Chevron blanc dessiné sur un canvas : les couches « symbol » n'ont pas besoin de police pour une
// image (le style vide de la carte n'a pas de glyphes)
const arrowImage = () => {
  const ratio = 2;
  const size = 12 * ratio;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 2 * ratio;
  ctx.lineCap = "square";
  ctx.beginPath();
  ctx.moveTo(4 * ratio, 2.5 * ratio);
  ctx.lineTo(8 * ratio, 6 * ratio);
  ctx.lineTo(4 * ratio, 9.5 * ratio);
  ctx.stroke();
  return { image: ctx.getImageData(0, 0, size, size), ratio };
};

const lineFeature = (points: TracePoint[]): GeoJSON.Feature<GeoJSON.LineString> => ({
  type: "Feature",
  properties: {},
  geometry: { type: "LineString", coordinates: points.map((p) => [p.lng, p.lat]) },
});

// Tracé (liseré blanc + trait rouge), flèches de sens de parcours et montée mise en avant
function TraceLayers({ points, highlight }: TraceLayersProps) {
  const { current: mapRef } = useMap();
  const [arrowReady, setArrowReady] = useState(false);

  useEffect(() => {
    const map = mapRef?.getMap();
    if (!map) return;
    if (!map.hasImage(ARROW_IMAGE)) {
      const arrow = arrowImage();
      if (!arrow) return;
      map.addImage(ARROW_IMAGE, arrow.image, { pixelRatio: arrow.ratio });
    }
    setArrowReady(true);
  }, [mapRef]);

  const trace = useMemo(() => lineFeature(points), [points]);
  const highlighted = useMemo(
    () => (highlight ? lineFeature(points.slice(highlight[0], highlight[1] + 1)) : null),
    [points, highlight]
  );

  return (
    <>
      <Source id="trail-trace" type="geojson" data={trace}>
        <Layer
          id="trail-trace-casing"
          type="line"
          layout={{ "line-join": "round", "line-cap": "round" }}
          paint={{ "line-color": "#ffffff", "line-width": 7 }}
        />
        <Layer
          id="trail-trace-line"
          type="line"
          layout={{ "line-join": "round", "line-cap": "round" }}
          paint={{ "line-color": TRACE_COLOR, "line-width": 4 }}
        />
        {arrowReady && (
          <Layer
            id="trail-trace-arrows"
            type="symbol"
            layout={{
              "symbol-placement": "line",
              "symbol-spacing": 80,
              "icon-image": ARROW_IMAGE,
              "icon-size": 1,
              "icon-rotation-alignment": "map",
              "icon-allow-overlap": true,
            }}
          />
        )}
      </Source>

      {highlighted && (
        <Source id="trail-highlight" type="geojson" data={highlighted}>
          <Layer
            id="trail-highlight-line"
            type="line"
            beforeId={arrowReady ? "trail-trace-arrows" : undefined}
            layout={{ "line-join": "round", "line-cap": "round" }}
            paint={{ "line-color": "#1a1a1a", "line-width": 6 }}
          />
        </Source>
      )}
    </>
  );
}

export default TraceLayers;
