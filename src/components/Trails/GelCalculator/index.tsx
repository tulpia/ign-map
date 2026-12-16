// Utils
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Alert,
  Anchor,
  Group,
  NumberInput,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import { IconAlertTriangle } from "@tabler/icons-react";

// Api / Services
import { gelsQuery } from "../../../api/gels/gels.api";

// Types / Interfaces
import { Gel } from "../../../api/gels/gels";

// Utils
import {
  SODIUM_MG_PER_HOUR,
  WATER_ML_PER_HOUR,
  computeFuelingPlan,
} from "../../../utils/nutrition";
import { formatDuration, formatLiters } from "../../../utils/trail";

interface GelCalculatorProps {
  // durée estimée de la sortie, en minutes
  estimatedTime: number;
}

const TARGET_PRESETS = ["60", "80", "90", "120"];

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Stack gap={0}>
      <Text size="xs" c="dimmed" tt="uppercase">
        {label}
      </Text>
      <Text fw={700} size="xl">
        {value}
      </Text>
    </Stack>
  );
}

// Calculateur : combien de gels pour tenir la cible de glucides sur la durée du trail
function GelCalculator({ estimatedTime }: GelCalculatorProps) {
  const { data: gels = [], isError } = useQuery(gelsQuery());

  const [durationMin, setDurationMin] = useState<number>(estimatedTime);
  const [target, setTarget] = useState<string>("80");
  const [drinkCarbs, setDrinkCarbs] = useState<number>(0);
  const [gelId, setGelId] = useState<string | null>(null);

  const gel: Gel | undefined = gels.find((g) => String(g.id) === gelId) ?? (gels.length > 0 ? gels[0] : undefined);

  const plan = useMemo(
    () =>
      gel
        ? computeFuelingPlan({
            durationMin,
            targetCarbsPerHour: Number(target),
            drinkCarbsPerHour: drinkCarbs,
            gelCarbs: gel.carbs_g,
            gelCaffeineMg: gel.caffeine_mg,
            gelSodiumMg: gel.sodium_mg,
          })
        : null,
    [durationMin, target, drinkCarbs, gel]
  );

  const hours = durationMin / 60;

  return (
    <Stack>
      <Title order={3}>Plan glucides</Title>

      <SimpleGrid cols={{ base: 1, sm: 2 }}>
        <NumberInput
          label="Durée de la sortie (minutes)"
          description={`Estimée : ${formatDuration(estimatedTime)}`}
          value={durationMin}
          onChange={(val) => {
            setDurationMin(Math.max(Number(val) || 0, 0));
          }}
          min={0}
          step={15}
        />
        <Stack gap={4}>
          <Text size="sm" fw={500}>
            Cible (g de glucides / heure)
          </Text>
          <SegmentedControl data={TARGET_PRESETS} value={target} onChange={setTarget} />
        </Stack>
        <NumberInput
          label="Boisson d'effort (g de glucides / heure)"
          description="0 si tu ne bois que de l'eau"
          value={drinkCarbs}
          onChange={(val) => {
            setDrinkCarbs(Math.max(Number(val) || 0, 0));
          }}
          min={0}
          step={10}
        />
        <Select
          label="Gel"
          placeholder="Choisir un gel"
          data={gels.map((g) => ({
            value: String(g.id),
            label: `${g.brand} ${g.name} (${String(g.carbs_g)} g)`,
          }))}
          value={gel ? String(gel.id) : null}
          onChange={setGelId}
          allowDeselect={false}
          searchable
        />
      </SimpleGrid>

      {isError && (
        <Alert color="red" icon={<IconAlertTriangle size={18} />}>
          Impossible de charger le catalogue de gels.
        </Alert>
      )}

      {plan && gel && (
        <>
          <Group gap="xl" wrap="wrap">
            <Stat label="Gels" value={String(plan.gelCount)} />
            <Stat
              label="Un gel toutes les"
              value={plan.intervalMin === null ? "-" : `${String(plan.intervalMin)} min`}
            />
            <Stat label="Glucides au total" value={`${String(plan.totalCarbs)} g`} />
            <Stat label="dont boisson" value={`${String(plan.drinkCarbs)} g`} />
            {plan.totalCaffeineMg > 0 && (
              <Stat label="Caféine" value={`${String(plan.totalCaffeineMg)} mg`} />
            )}
          </Group>

          {plan.schedule.length > 0 && (
            <Text size="sm">
              <Text span fw={500}>
                Prises :{" "}
              </Text>
              {plan.schedule.map((min) => formatDuration(min)).join(" · ")}
            </Text>
          )}

          <Text size="sm" c="dimmed">
            Eau : {formatLiters(WATER_ML_PER_HOUR.min * hours)} à{" "}
            {formatLiters(WATER_ML_PER_HOUR.max * hours)} sur la sortie. Sodium : {SODIUM_MG_PER_HOUR.min}{" "}
            à {SODIUM_MG_PER_HOUR.max} mg/h,{" "}
            {plan.gelSodiumMg === null
              ? "le sodium de ce gel n'est pas publié par la marque."
              : `les gels en apportent ${String(plan.gelSodiumMg)} mg sur ${String(
                  Math.round(SODIUM_MG_PER_HOUR.min * hours)
                )} à ${String(Math.round(SODIUM_MG_PER_HOUR.max * hours))} mg.`}
          </Text>

          {Number(target) > 90 && (
            <Alert color="yellow" icon={<IconAlertTriangle size={18} />}>
              Au-delà de 90 g/h, entraîne ton intestin à l&apos;entraînement : on ne passe pas de 60 à
              120 g/h le jour de la course.
            </Alert>
          )}

          <Text size="xs" c="dimmed">
            Valeurs {gel.brand} {gel.name} relevées le {gel.checked_at ?? "?"}
            {gel.source_url && (
              <>
                {" "}
                (
                <Anchor href={gel.source_url} target="_blank" rel="noreferrer" size="xs">
                  source
                </Anchor>
                )
              </>
            )}
            . Les recettes changent : vérifie l&apos;emballage.
          </Text>
        </>
      )}
    </Stack>
  );
}

export default GelCalculator;
