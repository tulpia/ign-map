// Calculs sur le tracé simplifié (GET /trails/{id}/geojson), sans rendu : profil, pentes,
// repères km, montées principales. Voir docs/PLAN-fiche-trail.md §2.

// Interfaces
import type { TrailGeojson } from "../api/trails/trails";

export interface TracePoint {
  lng: number;
  lat: number;
  // Altitude en m, null si le GPX n'en a pas
  ele: number | null;
  // Distance cumulée en km
  km: number;
}

export const toTracePoints = (geojson: TrailGeojson): TracePoint[] => {
  const { distances } = geojson.properties;
  return geojson.geometry.coordinates.map(([lng, lat, ele], i) => ({
    lng,
    lat,
    ele,
    km: distances[i] ?? 0,
  }));
};

// Le profil n'a de sens que si (presque) tous les points ont une altitude
export const hasElevation = (points: TracePoint[]): boolean =>
  points.length > 1 && points.filter((p) => p.ele !== null).length >= points.length * 0.9;

// Altitudes sans trou : un point sans altitude reprend la précédente (ou la suivante au début)
export const elevations = (points: TracePoint[]): number[] => {
  const firstKnown = points.find((p) => p.ele !== null)?.ele ?? 0;
  let last = firstKnown;
  return points.map((p) => {
    if (p.ele !== null) last = p.ele;
    return last;
  });
};

// ---------------------------------------------------------------------------
// Pentes

export interface SlopeClass {
  // Pente absolue minimale, en %
  min: number;
  label: string;
  color: string;
}

// Du plus faible au plus fort ; la classe d'un segment est la dernière dont il atteint le min
export const SLOPE_CLASSES: SlopeClass[] = [
  { min: 0, label: "< 5 %", color: "#40c057" },
  { min: 5, label: "5 à 10 %", color: "#fab005" },
  { min: 10, label: "10 à 15 %", color: "#fd7e14" },
  { min: 15, label: "15 à 25 %", color: "#e03131" },
  { min: 25, label: "25 % et plus", color: "#862e9c" },
];

export const slopeClassIndex = (grade: number): number => {
  const abs = Math.abs(grade);
  let index = 0;
  SLOPE_CLASSES.forEach((c, i) => {
    if (abs >= c.min) index = i;
  });
  return index;
};

// Fenêtre de lissage : la pente d'un segment est mesurée sur ~200 m autour de lui,
// sinon le bruit d'altitude du GPX donne des pics à 40 % sur 10 m
const SLOPE_WINDOW_KM = 0.2;

/**
 * Pente en % de chaque segment [i, i+1] (n - 1 valeurs), signée (négative en descente).
 */
export const segmentGrades = (points: TracePoint[]): number[] => {
  const ele = elevations(points);
  const n = points.length;
  const grades: number[] = [];
  let a = 0;
  let b = 0;
  for (let i = 0; i < n - 1; i += 1) {
    const mid = (points[i].km + points[i + 1].km) / 2;
    while (a < i && points[a + 1].km <= mid - SLOPE_WINDOW_KM / 2) a += 1;
    if (b < i + 1) b = i + 1;
    while (b < n - 1 && points[b].km < mid + SLOPE_WINDOW_KM / 2) b += 1;
    const dKm = points[b].km - points[a].km;
    grades.push(dKm > 0 ? ((ele[b] - ele[a]) / (dKm * 1000)) * 100 : 0);
  }
  return grades;
};

// ---------------------------------------------------------------------------
// Repères km

// Un repère tous les 1, 2, 5 ou 10 km selon la longueur, pour en garder une vingtaine au plus
export const kmMarkerStep = (totalKm: number): number =>
  [1, 2, 5, 10].find((s) => totalKm / s <= 20) ?? 20;

export interface KmMarker {
  km: number;
  // Index du premier point au-delà du repère
  index: number;
}

export const kmMarkers = (points: TracePoint[], step: number): KmMarker[] => {
  const markers: KmMarker[] = [];
  const total = points[points.length - 1]?.km ?? 0;
  let next = step;
  points.forEach((p, index) => {
    // Pas de repère collé à l'arrivée
    while (p.km >= next && next < total - step / 4) {
      markers.push({ km: next, index });
      next += step;
    }
  });
  return markers;
};

// ---------------------------------------------------------------------------
// Point à une distance donnée (ravitos, barrières, fins d'étape)

// Index du premier point dont la distance atteint `km` (recherche dichotomique)
export const indexAtKm = (points: TracePoint[], km: number): number => {
  let lo = 0;
  let hi = points.length - 1;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (points[mid].km < km) lo = mid + 1;
    else hi = mid;
  }
  return lo;
};

// ---------------------------------------------------------------------------
// Montées principales

export interface Climb {
  startIndex: number;
  endIndex: number;
  startKm: number;
  endKm: number;
  // D+ net, du bas au sommet de la montée, en m
  gain: number;
  // Pente moyenne en %
  grade: number;
  topEle: number;
}

// Une montée se termine quand on redescend de plus de 50 m sous son sommet (ou 10 % du gain)
const CLIMB_DROP_M = 50;
export const MIN_CLIMB_GAIN_M = 100;

/**
 * Montées continues de plus de 100 m de D+ : du point bas au sommet, en tolérant les replats
 * et les petites descentes. Dans l'ordre du parcours.
 */
export const mainClimbs = (points: TracePoint[], minGain = MIN_CLIMB_GAIN_M): Climb[] => {
  if (!hasElevation(points)) return [];
  const ele = elevations(points);
  const climbs: Climb[] = [];

  let low = 0;
  let high = 0;

  const close = () => {
    const gain = ele[high] - ele[low];
    if (high > low && gain >= minGain) {
      const lengthKm = points[high].km - points[low].km;
      climbs.push({
        startIndex: low,
        endIndex: high,
        startKm: points[low].km,
        endKm: points[high].km,
        gain: Math.round(gain),
        grade: lengthKm > 0 ? Math.round((gain / (lengthKm * 1000)) * 1000) / 10 : 0,
        topEle: Math.round(ele[high]),
      });
    }
  };

  for (let i = 1; i < ele.length; i += 1) {
    if (ele[i] > ele[high]) {
      high = i;
    } else {
      const drop = ele[high] - ele[i];
      const tolerance = Math.max(CLIMB_DROP_M, (ele[high] - ele[low]) * 0.1);
      if (ele[i] < ele[low] || drop > tolerance) {
        // La montée en cours est finie : on repart du point bas qui suit
        close();
        low = i;
        high = i;
      }
    }
    // Tant qu'on n'a pas commencé à monter, le point bas descend avec le tracé
    if (high === low && ele[i] <= ele[low]) {
      low = i;
      high = i;
    }
  }
  close();

  return climbs;
};
