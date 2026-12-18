// Utils
import { Anchor, Button, Divider, Group, Image, Stack, Table, Text, Title } from "@mantine/core";
import { IconDownload } from "@tabler/icons-react";

// Components
import TrailBadges from "../TrailBadges";
import GelCalculator from "../GelCalculator";

// Enums
import { FASTPACK_SLEEP_LABELS, TRAIL_TECHNICITY_DESCRIPTIONS } from "../../../api/trails/trails.enums";

// Utils
import { formatDuration, formatKm, formatRaceDate } from "../../../utils/trail";

// Interfaces
import { Trail } from "../../../api/trails/trails";

const apiUrl = String(import.meta.env.VITE_API_URL);

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Stack gap={0}>
      <Text size="xs" c="dimmed" tt="uppercase">
        {label}
      </Text>
      <Text fw={700} size="lg">
        {value}
      </Text>
    </Stack>
  );
}

// Fiche d'un trail : stats trail running, course, étapes fastpack, plan glucides, GPX
function TrailDetail({ trail }: { trail: Trail }) {
  const { stats } = trail;

  return (
    <Stack p="md" maw={960} mx="auto" gap="lg">
      {trail.images[0] && <Image src={trail.images[0]} h={280} radius={0} />}

      <Stack gap="xs">
        <Title order={1}>{trail.title}</Title>
        <TrailBadges trail={trail} />
      </Stack>

      <Group gap="xl" wrap="wrap">
        <Stat label="Distance" value={`${formatKm(stats.distance)} km`} />
        <Stat label="D+" value={`${String(stats.denivele)} m`} />
        <Stat label="Km-effort" value={String(stats.km_effort)} />
        {stats.denivele_per_km !== null && (
          <Stat label="D+ / km" value={`${String(stats.denivele_per_km)} m`} />
        )}
        <Stat
          label={stats.time_to_complete ? "Temps" : "Temps estimé"}
          value={formatDuration(stats.estimated_time)}
        />
      </Group>

      <Text size="sm" c="dimmed">
        Terrain : {TRAIL_TECHNICITY_DESCRIPTIONS[stats.technicity]}
      </Text>

      <Group>
        <Button
          component="a"
          href={`${apiUrl}/trails/${String(trail.id)}/gpx`}
          leftSection={<IconDownload size={16} />}
          variant="outline"
        >
          Télécharger le GPX
        </Button>
      </Group>

      <Text style={{ whiteSpace: "pre-line" }}>{trail.description}</Text>

      {trail.is_race && trail.race && (
        <>
          <Divider />
          <Stack gap="xs">
            <Title order={3}>Course</Title>
            <Text>
              Départ le {formatRaceDate(trail.race.start_at)} à{" "}
              {new Date(trail.race.start_at).toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
              {trail.race.end_at && `, fin le ${formatRaceDate(trail.race.end_at)}`}
            </Text>
            {trail.race.url && (
              <Anchor href={trail.race.url} target="_blank" rel="noreferrer">
                Site de la course
              </Anchor>
            )}
          </Stack>
        </>
      )}

      {trail.is_fastpack && trail.stages && trail.stages.length > 0 && (
        <>
          <Divider />
          <Stack gap="xs">
            <Title order={3}>Étapes</Title>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Étape</Table.Th>
                  <Table.Th>Km</Table.Th>
                  <Table.Th>Nuit</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {trail.stages.map((stage, index) => {
                  const previousKm = index > 0 ? trail.stages?.[index - 1]?.end_km ?? 0 : 0;
                  return (
                    <Table.Tr key={`${stage.name}-${String(stage.end_km)}`}>
                      <Table.Td>{stage.name}</Table.Td>
                      <Table.Td>
                        {formatKm(stage.end_km - previousKm)} km (fin au km {formatKm(stage.end_km)})
                      </Table.Td>
                      <Table.Td>
                        {stage.sleep_type ? FASTPACK_SLEEP_LABELS[stage.sleep_type] : "-"}
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </Stack>
        </>
      )}

      <Divider />
      <GelCalculator estimatedTime={stats.estimated_time} />
    </Stack>
  );
}

export default TrailDetail;
