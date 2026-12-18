// Utils
import { Card, Group, Image, Text } from "@mantine/core";

// Components
import TrailBadges from "../TrailBadges";

// Utils
import { formatDuration, formatKm } from "../../../utils/trail";

// Interfaces
import { Trail } from "../../../api/trails/trails";

function TrailCard({
  trail,
  selectedTrail,
  oneMouseEnter,
  onMouseOut,
}: {
  trail: Trail;
  selectedTrail: Trail | null;
  oneMouseEnter?: () => void;
  onMouseOut?: () => void;
}) {
  const description: string =
    trail.description.length > 100 ? `${trail.description.slice(0, 100)}...` : trail.description;

  return (
    <Card
      padding="lg"
      withBorder
      onMouseEnter={oneMouseEnter}
      onMouseLeave={onMouseOut}
      style={{
        cursor: "pointer",
        backgroundColor:
          selectedTrail?.id === trail.id
            ? "var(--mantine-color-default-hover)"
            : "var(--mantine-color-body)",
      }}
    >
      <Card.Section>
        <Image src={trail.images[0]} height={160} alt="" />
      </Card.Section>

      <Text fw={500} mt="md">
        {trail.title}
      </Text>

      <Group gap="xs" mt={4} mb="xs">
        <Text size="sm">{formatKm(trail.stats.distance)} km</Text>
        <Text size="sm">{trail.stats.denivele} m D+</Text>
        <Text size="sm" c="dimmed">
          {trail.stats.km_effort} km-effort · ~{formatDuration(trail.stats.estimated_time)}
        </Text>
      </Group>

      <TrailBadges trail={trail} />

      <Text size="sm" c="dimmed" mt="xs">
        {description}
      </Text>
    </Card>
  );
}

TrailCard.defaultProps = {
  oneMouseEnter: undefined,
  onMouseOut: undefined,
};

export default TrailCard;
