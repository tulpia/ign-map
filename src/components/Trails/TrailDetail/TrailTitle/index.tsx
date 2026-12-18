// Utils
import { Group, Rating, Stack, Text, Title } from "@mantine/core";

// Components
import TrailBadges from "../../TrailBadges";
import TrailActions from "../TrailActions";

// Interfaces
import { Trail } from "../../../../api/trails/trails";

const formatLocation = ({ city, department }: Trail["location"]): string | null =>
  [city, department].filter(Boolean).join(", ") || null;

// Titre, note moyenne, nombre d'avis, lieu, badges et actions
function TrailTitle({ trail }: { trail: Trail }) {
  const location = formatLocation(trail.location);

  return (
    <Stack gap="xs">
      <Group justify="space-between" align="flex-start" wrap="nowrap" gap="md">
        <Title order={1} style={{ minWidth: 0, overflowWrap: "anywhere" }}>
          {trail.title}
        </Title>
        <TrailActions trail={trail} />
      </Group>

      <Group gap="xs" c="dimmed" fz="sm">
        {trail.avis_note !== null ? (
          <Group gap={6} wrap="nowrap">
            <Rating value={trail.avis_note} fractions={10} readOnly size="sm" />
            <Text fz="sm" fw={600} c="var(--mantine-color-text)">
              {trail.avis_note.toLocaleString("fr-FR")}
            </Text>
            <Text fz="sm">({trail.avis_count} avis)</Text>
          </Group>
        ) : (
          <Text fz="sm">Pas encore d&apos;avis</Text>
        )}
        {location && (
          <>
            <Text fz="sm" aria-hidden>
              ·
            </Text>
            <Text fz="sm">{location}</Text>
          </>
        )}
      </Group>

      <TrailBadges trail={trail} />
    </Stack>
  );
}

export default TrailTitle;
