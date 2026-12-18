// Utils
import { PointerEvent, RefObject, useMemo } from "react";
import { Box } from "@mantine/core";
import { useElementSize } from "@mantine/hooks";
import {
  elevations,
  indexAtKm,
  KmMarker,
  SLOPE_CLASSES,
  slopeClassIndex,
  TracePoint,
} from "../../../../utils/geojson";
import { formatKm } from "../../../../utils/trail";

// Assets
import classes from "./ElevationProfile.module.css";

interface ElevationProfileProps {
  points: TracePoint[];
  // Pente de chaque segment [i, i+1], en %
  grades: number[];
  kmMarkers: KmMarker[];
  height: number;
  // Index du point survolé (profil ou carte), partagé avec la carte
  hoveredIndex: number | null;
  onHover: (index: number | null) => void;
  // Montée mise en avant (survol de la liste des montées)
  highlight?: [number, number] | null;
}

const MARGIN = { top: 10, right: 12, bottom: 18, left: 44 };

// Deux ou trois graduations d'altitude « rondes » entre min et max
const altitudeTicks = (min: number, max: number): number[] => {
  const step = [50, 100, 200, 250, 500, 1000].find((s) => (max - min) / s <= 3) ?? 1000;
  const ticks: number[] = [];
  for (let v = Math.ceil(min / step) * step; v <= max; v += step) ticks.push(v);
  return ticks;
};

const formatAltitude = (m: number) => `${Math.round(m).toLocaleString("fr-FR")} m`;

const formatGrade = (grade: number) =>
  `${grade > 0 ? "+" : ""}${(Math.round(grade * 10) / 10).toLocaleString("fr-FR")} %`;

// Profil altimétrique en surimpression en bas de la carte, coloré par classe de pente.
// SVG maison plutôt que @mantine/charts : le remplissage par pente et le point piloté par la carte
// sont plus simples à dessiner directement (voir docs/PLAN-fiche-trail.md §2).
function ElevationProfile({
  points,
  grades,
  kmMarkers,
  height,
  hoveredIndex,
  onHover,
  highlight,
}: ElevationProfileProps) {
  const { ref, width } = useElementSize<HTMLDivElement>();
  const ele = useMemo(() => elevations(points), [points]);
  const totalKm = points[points.length - 1]?.km ?? 0;

  const chart = useMemo(() => {
    const innerW = Math.max(width - MARGIN.left - MARGIN.right, 1);
    const innerH = Math.max(height - MARGIN.top - MARGIN.bottom, 1);
    const minE = Math.min(...ele);
    const maxE = Math.max(...ele);
    // Un peu d'air sous le point le plus bas ; au moins 100 m d'amplitude sur un trail plat
    const range = Math.max(maxE - minE, 100);
    const floor = minE - range * 0.08;
    const x = (km: number) => MARGIN.left + (totalKm > 0 ? (km / totalKm) * innerW : 0);
    const y = (e: number) => MARGIN.top + ((maxE - e) / (maxE - floor)) * innerH;
    const baseY = MARGIN.top + innerH;

    // Une aire par suite de segments de la même classe de pente
    const areas: { start: number; color: string; d: string }[] = [];
    let start = 0;
    for (let i = 1; i <= grades.length; i += 1) {
      const cls = slopeClassIndex(grades[start]);
      if (i === grades.length || slopeClassIndex(grades[i]) !== cls) {
        let d = `M${x(points[start].km).toFixed(1)},${baseY.toFixed(1)}`;
        for (let j = start; j <= i; j += 1) {
          d += `L${x(points[j].km).toFixed(1)},${y(ele[j]).toFixed(1)}`;
        }
        d += `L${x(points[i].km).toFixed(1)},${baseY.toFixed(1)}Z`;
        areas.push({ start, color: SLOPE_CLASSES[cls].color, d });
        start = i;
      }
    }

    const line = points
      .map((p, i) => `${i === 0 ? "M" : "L"}${x(p.km).toFixed(1)},${y(ele[i]).toFixed(1)}`)
      .join("");

    return { x, y, baseY, innerW, areas, line, ticks: altitudeTicks(minE, maxE) };
  }, [width, height, ele, grades, points, totalKm]);

  const handlePointer = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left - MARGIN.left) / chart.innerW;
    if (ratio < 0 || ratio > 1) {
      onHover(null);
      return;
    }
    onHover(indexAtKm(points, ratio * totalKm));
  };

  const hovered = hoveredIndex !== null ? points[hoveredIndex] : null;
  const hoveredX = hovered ? chart.x(hovered.km) : 0;
  const hoveredGrade =
    hoveredIndex !== null ? grades[Math.min(hoveredIndex, grades.length - 1)] : 0;
  // Étiquette du point survolé : à gauche du curseur quand on approche du bord droit
  const labelOnLeft = hoveredX > width - 150;

  return (
    <Box ref={ref as RefObject<HTMLDivElement>} className={classes.root} h={height}>
      {width > 0 && (
        <svg
          width={width}
          height={height}
          className={classes.svg}
          role="img"
          aria-label="Profil altimétrique"
          onPointerMove={handlePointer}
          onPointerDown={handlePointer}
          onPointerLeave={() => {
            onHover(null);
          }}
        >
          {chart.ticks.map((t) => (
            <g key={t}>
              <line
                x1={MARGIN.left}
                x2={width - MARGIN.right}
                y1={chart.y(t)}
                y2={chart.y(t)}
                className={classes.grid}
              />
              <text
                x={MARGIN.left - 6}
                y={chart.y(t) + 3}
                className={classes.axis}
                textAnchor="end"
              >
                {t.toLocaleString("fr-FR")}
              </text>
            </g>
          ))}

          {highlight && (
            <rect
              x={chart.x(points[highlight[0]].km)}
              y={MARGIN.top}
              width={chart.x(points[highlight[1]].km) - chart.x(points[highlight[0]].km)}
              height={chart.baseY - MARGIN.top}
              className={classes.highlight}
            />
          )}

          {chart.areas.map((a) => (
            <path key={a.start} d={a.d} fill={a.color} className={classes.area} />
          ))}
          <path d={chart.line} className={classes.line} />

          {kmMarkers.map((m) => (
            <text
              key={m.km}
              x={chart.x(m.km)}
              y={height - 5}
              className={classes.axis}
              textAnchor="middle"
            >
              {m.km}
            </text>
          ))}
          <text x={MARGIN.left - 6} y={height - 5} className={classes.axis} textAnchor="end">
            km
          </text>

          {hovered && (
            <g pointerEvents="none">
              <line
                x1={hoveredX}
                x2={hoveredX}
                y1={MARGIN.top}
                y2={chart.baseY}
                className={classes.cursor}
              />
              <circle
                cx={hoveredX}
                cy={chart.y(ele[hoveredIndex ?? 0])}
                r={5}
                className={classes.dot}
              />
              <text
                x={labelOnLeft ? hoveredX - 8 : hoveredX + 8}
                y={MARGIN.top + 10}
                textAnchor={labelOnLeft ? "end" : "start"}
                className={classes.label}
              >
                {`km ${formatKm(hovered.km)} · ${formatAltitude(ele[hoveredIndex ?? 0])} · ${formatGrade(hoveredGrade)}`}
              </text>
            </g>
          )}
        </svg>
      )}
    </Box>
  );
}

ElevationProfile.defaultProps = {
  highlight: null,
};

export default ElevationProfile;
