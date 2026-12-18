// Utils
import { useCallback, useMemo, useState } from "react";
import { Box, Skeleton, Stack, Text, Title, useMatches } from "@mantine/core";
import { useQuery } from "@tanstack/react-query";
import { MapLayerMouseEvent, Marker } from "react-map-gl/maplibre";
import {
  Climb,
  hasElevation,
  indexAtKm,
  kmMarkers as computeKmMarkers,
  kmMarkerStep,
  mainClimbs,
  segmentGrades,
  toTracePoints,
  TracePoint,
} from "../../../../utils/geojson";
import { formatKm } from "../../../../utils/trail";

// Components
import Map, { MapBounds } from "../../../Map";
import ElevationProfile from "../ElevationProfile";
import MapLegend from "../MapLegend";
import TrailClimbs from "../TrailClimbs";
import TraceLayers from "./TraceLayers";
import { AidBadge, CutoffBadge, FinishBadge, KmBadge, StageBadge, StartBadge } from "./badges";

// Api / Services
import { trailGeojsonQuery } from "../../../../api/trails/trails.api";

// Interfaces
import { Trail } from "../../../../api/trails/trails";

// Assets
import classes from "./TrailMap.module.css";

// Distance max entre le curseur et le tracé pour que le survol de la carte suive le tracé, en px
const HOVER_TOLERANCE_PX = 24;

const traceBounds = (points: TracePoint[]): MapBounds => {
  const lngs = points.map((p) => p.lng);
  const lats = points.map((p) => p.lat);
  return [
    [Math.min(...lngs), Math.min(...lats)],
    [Math.max(...lngs), Math.max(...lats)],
  ];
};

// Point du tracé le plus proche du curseur, à l'écran
const nearestIndex = (event: MapLayerMouseEvent, points: TracePoint[]): number | null => {
  const map = event.target;
  let best: number | null = null;
  let bestDist = HOVER_TOLERANCE_PX ** 2;
  points.forEach((p, i) => {
    const { x, y } = map.project([p.lng, p.lat]);
    const d = (x - event.point.x) ** 2 + (y - event.point.y) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  });
  return best;
};

interface PlacedMarker {
  key: string;
  point: TracePoint;
  element: JSX.Element;
  // Décalage en px, pour ne pas recouvrir un autre point au même endroit
  offset?: [number, number];
}

// "2027-06-12 10:30" -> "sam. 12 juin à 10:30"
const formatCutoff = (time: string) => {
  const date = new Date(time.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) return time;
  const day = date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" });
  const hour = date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  return `${day} à ${hour}`;
};

// Carte du tracé avec le profil altimétrique en surimpression et les montées principales.
// Le point survolé vit ici et descend vers la carte et le profil (voir docs/PLAN-fiche-trail.md §2).
function TrailMap({ trail }: { trail: Trail }) {
  const { data, isPending, isError } = useQuery(trailGeojsonQuery(trail.id));
  const height = useMatches({ base: 320, sm: 480 }, { getInitialValueInEffect: false });
  const profileHeight = useMatches({ base: 96, sm: 120 }, { getInitialValueInEffect: false });

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [highlight, setHighlight] = useState<Climb | null>(null);

  const trace = useMemo(() => {
    if (!data) return null;
    const points = toTracePoints(data);
    if (points.length < 2) return null;
    const totalKm = points[points.length - 1].km;
    const withProfile = hasElevation(points);
    return {
      points,
      totalKm,
      withProfile,
      grades: segmentGrades(points),
      kmMarkers: computeKmMarkers(points, kmMarkerStep(totalKm)),
      climbs: mainClimbs(points),
      bounds: traceBounds(points),
    };
  }, [data]);

  const handleMouseMove = useCallback(
    (event: MapLayerMouseEvent) => {
      if (trace) setHoveredIndex(nearestIndex(event, trace.points));
    },
    [trace]
  );

  if (isPending) return <Skeleton h={height} radius={0} />;

  if (isError || !trace) {
    return (
      <Text size="sm" c="dimmed">
        Le tracé n&apos;est pas disponible pour ce trail.
      </Text>
    );
  }

  const { points, totalKm, withProfile } = trace;
  const isLoop = Boolean(trail.stats.is_loop);
  const atKm = (km: number) => points[indexAtKm(points, Math.min(km, totalKm))];

  const markers: PlacedMarker[] = [
    ...trace.kmMarkers.map((m) => ({
      key: `km-${String(m.km)}`,
      point: points[m.index],
      element: <KmBadge km={m.km} title={`km ${String(m.km)}`} />,
    })),
    ...(trail.is_fastpack && trail.stages
      ? trail.stages
          .filter((s) => s.end_km < totalKm - 0.1)
          .map((s) => ({
            key: `stage-${s.name}-${String(s.end_km)}`,
            point: atKm(s.end_km),
            element: <StageBadge title={`Fin d'étape : ${s.name} (km ${formatKm(s.end_km)})`} />,
          }))
      : []),
    ...(trail.is_race && trail.race
      ? [
          ...trail.race.aid_stations.map((a) => ({
            key: `aid-${a.name}-${String(a.km)}`,
            point: atKm(a.km),
            element: (
              <AidBadge
                full={a.type === "complet"}
                title={`Ravitaillement ${a.type === "complet" ? "complet" : "eau"} : ${a.name} (km ${formatKm(a.km)})`}
              />
            ),
          })),
          ...trail.race.cutoffs.map((c) => ({
            key: `cutoff-${c.name}-${String(c.km)}`,
            point: atKm(c.km),
            // Barrière souvent au même endroit qu'un ravito : on la décale à droite
            offset: trail.race?.aid_stations.some((a) => Math.abs(a.km - c.km) < 0.3)
              ? ([24, 0] as [number, number])
              : undefined,
            element: (
              <CutoffBadge
                title={`Barrière : ${c.name} (km ${formatKm(c.km)}), ${formatCutoff(c.time)}`}
              />
            ),
          })),
        ]
      : []),
    ...(isLoop
      ? []
      : [
          {
            key: "finish",
            point: points[points.length - 1],
            element: <FinishBadge title="Arrivée" />,
          },
        ]),
    {
      key: "start",
      point: points[0],
      element: <StartBadge loop={isLoop} title={isLoop ? "Départ et arrivée" : "Départ"} />,
    },
  ];

  const hovered = hoveredIndex !== null ? points[hoveredIndex] : null;
  const highlightRange: [number, number] | null = highlight
    ? [highlight.startIndex, highlight.endIndex]
    : null;
  const inset = withProfile ? profileHeight : 0;

  return (
    <Stack gap="lg">
      <Box
        h={height}
        pos="relative"
        style={{ border: "1px solid var(--mantine-color-default-border)" }}
      >
        <Map
          bounds={trace.bounds}
          boundsPadding={{ top: 56, right: 56, bottom: inset + 32, left: 56 }}
          bottomInset={inset}
          cooperativeGestures
          onMouseMove={handleMouseMove}
          onMouseLeave={() => {
            setHoveredIndex(null);
          }}
          overlay={
            <>
              <MapLegend
                isLoop={isLoop}
                hasAidStations={Boolean(trail.is_race && trail.race?.aid_stations.length)}
                hasCutoffs={Boolean(trail.is_race && trail.race?.cutoffs.length)}
                hasStages={Boolean(trail.is_fastpack && trail.stages?.length)}
                hasProfile={withProfile}
              />
              {withProfile && (
                <ElevationProfile
                  points={points}
                  grades={trace.grades}
                  kmMarkers={trace.kmMarkers}
                  height={profileHeight}
                  hoveredIndex={hoveredIndex}
                  onHover={setHoveredIndex}
                  highlight={highlightRange}
                />
              )}
            </>
          }
        >
          <TraceLayers points={points} highlight={highlightRange} />
          {markers.map((m) => (
            <Marker
              key={m.key}
              longitude={m.point.lng}
              latitude={m.point.lat}
              anchor="center"
              offset={m.offset}
            >
              {m.element}
            </Marker>
          ))}
          {hovered && (
            <Marker longitude={hovered.lng} latitude={hovered.lat} anchor="center">
              <div className={classes.hovered} />
            </Marker>
          )}
        </Map>
      </Box>

      {withProfile && (
        <Stack gap="xs">
          <Title order={3} size="h5">
            Montées principales
          </Title>
          <TrailClimbs climbs={trace.climbs} onHighlight={setHighlight} />
        </Stack>
      )}
    </Stack>
  );
}

export default TrailMap;
