// Utils
import { ReactNode } from "react";
import { Group, Stack, Text, useMatches } from "@mantine/core";

// Components
import TechnicityDots from "../TechnicityDots";

// Utils
import { formatDuration, formatKm } from "../../../../utils/trail";

// Enums
import { TRAIL_TECHNICITY_LABELS } from "../../../../api/trails/trails.enums";

// Interfaces
import { TrailStats } from "../../../../api/trails/trails";

const formatMeters = (m: number): string => `${m.toLocaleString("fr-FR")} m`;

interface StatProps {
  label: string;
  value: ReactNode;
  // Stat principale (gros chiffres) ou secondaire
  primary?: boolean;
}

function Stat({ label, value, primary }: StatProps) {
  const primarySize = useMatches({ base: 28, sm: 32 });

  return (
    <Stack gap={2}>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600} lts="0.04em">
        {label}
      </Text>
      {typeof value === "string" ? (
        <Text fw={700} fz={primary ? primarySize : "lg"} lh={1.1}>
          {value}
        </Text>
      ) : (
        value
      )}
    </Stack>
  );
}

Stat.defaultProps = {
  primary: false,
};

// Bande de stats : distance, D+, D-, technicité au premier plan ; km-effort, altitude, temps en second
function TrailStatsBar({ stats }: { stats: TrailStats }) {
  const primaryGap = useMatches({ base: 24, sm: 48 });

  return (
    <Stack gap="md">
      <Group gap={primaryGap} wrap="wrap" align="flex-end">
        <Stat primary label="Distance" value={`${formatKm(stats.distance)} km`} />
        <Stat primary label="D+" value={formatMeters(stats.denivele)} />
        {stats.denivele_negatif !== null && (
          <Stat primary label="D-" value={formatMeters(stats.denivele_negatif)} />
        )}
        <Stat
          label="Technicité"
          value={
            <Group gap="xs" wrap="nowrap" h={35} align="center">
              <TechnicityDots technicity={stats.technicity} />
              <Text fw={600}>{TRAIL_TECHNICITY_LABELS[stats.technicity]}</Text>
            </Group>
          }
        />
      </Group>

      <Group gap="xl" wrap="wrap">
        <Stat label="Km-effort" value={formatKm(stats.km_effort)} />
        {stats.denivele_per_km !== null && (
          <Stat label="D+ / km" value={formatMeters(stats.denivele_per_km)} />
        )}
        {stats.altitude_max !== null && (
          <Stat label="Altitude max" value={formatMeters(stats.altitude_max)} />
        )}
        <Stat
          label={stats.time_to_complete ? "Temps" : "Temps estimé"}
          value={formatDuration(stats.estimated_time)}
        />
      </Group>
    </Stack>
  );
}

export default TrailStatsBar;
