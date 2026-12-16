// Technicité du terrain (remplace l'ancienne difficulté), cf. docs/PRE-PLAN-trail-running.md
export enum TrailTechnicity {
  Roulant = 1,
  PeuTechnique = 2,
  Technique = 3,
  TresTechnique = 4,
}

export const TRAIL_TECHNICITY_LABELS: Record<TrailTechnicity, string> = {
  [TrailTechnicity.Roulant]: "Roulant",
  [TrailTechnicity.PeuTechnique]: "Peu technique",
  [TrailTechnicity.Technique]: "Technique",
  [TrailTechnicity.TresTechnique]: "Très technique",
};

export const TRAIL_TECHNICITY_DESCRIPTIONS: Record<TrailTechnicity, string> = {
  [TrailTechnicity.Roulant]: "Pistes, chemins larges, on court tout le temps",
  [TrailTechnicity.PeuTechnique]: "Monotraces, quelques racines ou cailloux",
  [TrailTechnicity.Technique]: "Pierriers, marches, descentes cassantes",
  [TrailTechnicity.TresTechnique]: "Passages aériens, mains parfois nécessaires",
};

// Tranches de distance (filter[distance], combinées en OU, "fastpack" compris)
export enum TrailDistanceBucket {
  LessThan20 = "lt20",
  From20To30 = "20_30",
  From30To45 = "30_45",
  From45To60 = "45_60",
  MoreThan60 = "gt60",
  Fastpack = "fastpack",
}

export const TRAIL_DISTANCE_LABELS: Record<TrailDistanceBucket, string> = {
  [TrailDistanceBucket.LessThan20]: "< 20 km",
  [TrailDistanceBucket.From20To30]: "20-30 km",
  [TrailDistanceBucket.From30To45]: "30-45 km",
  [TrailDistanceBucket.From45To60]: "50 km",
  [TrailDistanceBucket.MoreThan60]: "Ultra (> 60 km)",
  [TrailDistanceBucket.Fastpack]: "Fastpack",
};

// Tranches de D+ (filter[denivele])
export enum TrailDeniveleBucket {
  LessThan500 = "lt500",
  From500To1500 = "500_1500",
  From1500To3000 = "1500_3000",
  MoreThan3000 = "gt3000",
}

export const TRAIL_DENIVELE_LABELS: Record<TrailDeniveleBucket, string> = {
  [TrailDeniveleBucket.LessThan500]: "< 500 m",
  [TrailDeniveleBucket.From500To1500]: "500-1 500 m",
  [TrailDeniveleBucket.From1500To3000]: "1 500-3 000 m",
  [TrailDeniveleBucket.MoreThan3000]: "> 3 000 m",
};

// Hébergement en fin d'étape de fastpack
export enum FastpackSleepType {
  RefugeGarde = "refuge_garde",
  RefugeNonGarde = "refuge_non_garde",
  Gite = "gite",
  Bivouac = "bivouac",
  Autre = "autre",
}

export const FASTPACK_SLEEP_LABELS: Record<FastpackSleepType, string> = {
  [FastpackSleepType.RefugeGarde]: "Refuge gardé",
  [FastpackSleepType.RefugeNonGarde]: "Refuge non gardé",
  [FastpackSleepType.Gite]: "Gîte",
  [FastpackSleepType.Bivouac]: "Bivouac",
  [FastpackSleepType.Autre]: "Autre",
};

export enum TrailMapSort {
  Distance = "distance",
  Titre = "title",
  "Temps de complétion" = "time_to_complete",
  "Denivelé" = "denivele",
  "Km-effort" = "km_effort",
  "Date de course" = "race_start_at",
}
