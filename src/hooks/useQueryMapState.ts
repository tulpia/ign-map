// Utils
import {
  useQueryState,
  parseAsArrayOf,
  parseAsBoolean,
  parseAsFloat,
  parseAsString,
  parseAsNumberLiteral,
  parseAsStringEnum,
} from "nuqs";

// Enums
import {
  TrailDeniveleBucket,
  TrailDistanceBucket,
  TrailMapSort,
  TrailTechnicity,
} from "../api/trails/trails.enums";

const TECHNICITY_VALUES = [
  TrailTechnicity.Roulant,
  TrailTechnicity.PeuTechnique,
  TrailTechnicity.Technique,
  TrailTechnicity.TresTechnique,
] as const;

// Hook pour synchroniser le filtrage de la carte avec l'URL
export function useQueryMapState() {
  // @TODO : Remplacer les valeurs par defaut par celles du user en calculant une bbox par rapport a son point
  const options = { shallow: false };

  const [latMin, setLatMin] = useQueryState(
    "lat_min",
    parseAsFloat.withDefault(45.0517).withOptions(options)
  );
  const [latMax, setLatMax] = useQueryState(
    "lat_max",
    parseAsFloat.withDefault(45.9385).withOptions(options)
  );
  const [lngMin, setLngMin] = useQueryState(
    "lng_min",
    parseAsFloat.withDefault(5.6219).withOptions(options)
  );
  const [lngMax, setLngMax] = useQueryState(
    "lng_max",
    parseAsFloat.withDefault(7.1856).withOptions(options)
  );
  const [technicity, setTechnicity] = useQueryState(
    "technicity",
    parseAsArrayOf(parseAsNumberLiteral(TECHNICITY_VALUES)).withOptions(options)
  );
  const [distance, setDistance] = useQueryState(
    "distance",
    parseAsArrayOf(parseAsStringEnum<TrailDistanceBucket>(Object.values(TrailDistanceBucket))).withOptions(
      options
    )
  );
  const [denivele, setDenivele] = useQueryState(
    "denivele",
    parseAsArrayOf(parseAsStringEnum<TrailDeniveleBucket>(Object.values(TrailDeniveleBucket))).withOptions(
      options
    )
  );
  const [race, setRace] = useQueryState("race", parseAsBoolean.withOptions(options));
  // Dates "YYYY-MM-DD" (chaîne brute, pour éviter les décalages de fuseau)
  const [raceFrom, setRaceFrom] = useQueryState("race_from", parseAsString.withOptions(options));
  const [raceTo, setRaceTo] = useQueryState("race_to", parseAsString.withOptions(options));
  const [sort, setSort] = useQueryState(
    "sort",
    parseAsStringEnum<TrailMapSort>(Object.values(TrailMapSort)).withOptions(options)
  );

  return {
    latMin,
    latMax,
    lngMin,
    lngMax,
    technicity,
    distance,
    denivele,
    race,
    raceFrom,
    raceTo,
    sort,
    setLatMin,
    setLatMax,
    setLngMin,
    setLngMax,
    setTechnicity,
    setDistance,
    setDenivele,
    setRace,
    setRaceFrom,
    setRaceTo,
    setSort,
  };
}
