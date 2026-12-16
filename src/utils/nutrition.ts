// Calcul du plan glucides / gels d'une sortie, cf. docs/PRE-PLAN-trail-running.md (§2.5)

export interface FuelingInput {
  // durée de la sortie en minutes
  durationMin: number;
  // cible de glucides par heure (g/h)
  targetCarbsPerHour: number;
  // glucides apportés par la boisson d'effort, par heure (g/h)
  drinkCarbsPerHour: number;
  // glucides d'un gel (g)
  gelCarbs: number;
  gelCaffeineMg?: number;
  gelSodiumMg?: number | null;
  // premier gel après N minutes (estomac vide au départ inutile)
  firstGelAtMin?: number;
}

export interface FuelingPlan {
  totalCarbs: number;
  drinkCarbs: number;
  gelCarbsNeeded: number;
  gelCount: number;
  // minutes entre deux gels (null si aucun gel)
  intervalMin: number | null;
  // minutes depuis le départ de chaque prise
  schedule: number[];
  totalCaffeineMg: number;
  // null si la marque ne publie pas le sodium
  gelSodiumMg: number | null;
}

export const FIRST_GEL_AT_MIN = 30;

// Repères généraux (à adapter à la chaleur et à la personne)
export const WATER_ML_PER_HOUR = { min: 500, max: 750 };
export const SODIUM_MG_PER_HOUR = { min: 300, max: 600 };

export function computeFuelingPlan({
  durationMin,
  targetCarbsPerHour,
  drinkCarbsPerHour,
  gelCarbs,
  gelCaffeineMg = 0,
  gelSodiumMg = null,
  firstGelAtMin = FIRST_GEL_AT_MIN,
}: FuelingInput): FuelingPlan {
  const hours = Math.max(durationMin, 0) / 60;
  const totalCarbs = Math.round(targetCarbsPerHour * hours);
  const drinkCarbs = Math.round(Math.min(drinkCarbsPerHour, targetCarbsPerHour) * hours);
  const gelCarbsNeeded = Math.max(totalCarbs - drinkCarbs, 0);
  const gelCount = gelCarbs > 0 ? Math.ceil(gelCarbsNeeded / gelCarbs) : 0;

  // Prises réparties entre le premier gel et la fin (pas de gel dans les 10 dernières minutes)
  const start = Math.min(firstGelAtMin, durationMin);
  const end = Math.max(durationMin - 10, start);
  let schedule: number[] = [];
  let intervalMin: number | null = null;

  if (gelCount === 1) {
    schedule = [start];
  } else if (gelCount > 1) {
    intervalMin = (end - start) / (gelCount - 1);
    const step = intervalMin;
    schedule = Array.from({ length: gelCount }, (_, i) => Math.round(start + i * step));
  }

  return {
    totalCarbs,
    drinkCarbs,
    gelCarbsNeeded,
    gelCount,
    intervalMin: intervalMin === null ? null : Math.round(intervalMin),
    schedule,
    totalCaffeineMg: gelCount * gelCaffeineMg,
    gelSodiumMg: gelSodiumMg === null ? null : gelCount * gelSodiumMg,
  };
}
