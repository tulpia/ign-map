// Utils
import { Flex, MultiSelect, Switch, TextInput } from "@mantine/core";

// Hooks
import { useQueryMapState } from "../../../hooks/useQueryMapState";

// Components
import Filter from "./Filter";
import PlaceSearch from "./PlaceSearch";

// Enums
import {
  TRAIL_DENIVELE_LABELS,
  TRAIL_DISTANCE_LABELS,
  TRAIL_TECHNICITY_LABELS,
  TrailDeniveleBucket,
  TrailDistanceBucket,
  TrailMapSort,
  TrailTechnicity,
} from "../../../api/trails/trails.enums";

// Types / Interfaces
import { PlaceSuggestion } from "../../../api/geocoding/geocoding";

interface FiltersProps {
  onPlaceSelect: (place: PlaceSuggestion) => void;
}

const toOptions = <T extends string | number>(labels: Record<T, string>) =>
  Object.entries<string>(labels).map(([value, label]) => ({ value, label }));

function Filters({ onPlaceSelect }: FiltersProps) {
  const {
    technicity,
    distance,
    denivele,
    race,
    raceFrom,
    raceTo,
    sort,
    setTechnicity,
    setDistance,
    setDenivele,
    setRace,
    setRaceFrom,
    setRaceTo,
    setSort,
  } = useQueryMapState();

  return (
    <Flex
      direction="row"
      align="flex-end"
      wrap="wrap"
      p="md"
      gap="md"
      style={{
        borderTop: "1px solid var(--mantine-color-text)",
        borderBottom: "1px solid var(--mantine-color-text)",
        borderLeft: "0",
        borderRight: 0,
      }}
    >
      <PlaceSearch onSelect={onPlaceSelect} />
      <Filter
        label="Trier par"
        data={Object.entries(TrailMapSort).map(([label, value]) => ({
          label,
          value,
        }))}
        value={sort}
        setValue={setSort}
      />
      <MultiSelect
        label="Technicité"
        placeholder={technicity?.length ? undefined : "Toutes"}
        data={toOptions(TRAIL_TECHNICITY_LABELS)}
        value={(technicity ?? []).map(String)}
        onChange={(values) => {
          setTechnicity(values.length ? values.map((v) => Number(v) as TrailTechnicity) : null);
        }}
        clearable
        w={220}
      />
      <MultiSelect
        label="Distance"
        placeholder={distance?.length ? undefined : "Toutes"}
        data={toOptions(TRAIL_DISTANCE_LABELS)}
        value={distance ?? []}
        onChange={(values) => {
          setDistance(values.length ? (values as TrailDistanceBucket[]) : null);
        }}
        clearable
        w={220}
      />
      <MultiSelect
        label="D+"
        placeholder={denivele?.length ? undefined : "Tous"}
        data={toOptions(TRAIL_DENIVELE_LABELS)}
        value={denivele ?? []}
        onChange={(values) => {
          setDenivele(values.length ? (values as TrailDeniveleBucket[]) : null);
        }}
        clearable
        w={200}
      />
      <Switch
        label="Courses"
        checked={!!race}
        onChange={(e) => {
          const { checked } = e.currentTarget;
          setRace(checked || null);
          if (!checked) {
            setRaceFrom(null);
            setRaceTo(null);
          }
        }}
        mb={8}
      />
      {race && (
        <>
          <TextInput
            type="date"
            label="Du"
            value={raceFrom ?? ""}
            onChange={(e) => {
              setRaceFrom(e.currentTarget.value || null);
            }}
          />
          <TextInput
            type="date"
            label="Au"
            value={raceTo ?? ""}
            onChange={(e) => {
              setRaceTo(e.currentTarget.value || null);
            }}
          />
        </>
      )}
    </Flex>
  );
}

export default Filters;
