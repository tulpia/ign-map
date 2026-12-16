// Utils
import { Badge, Card, Group, Image, Text } from "@mantine/core";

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

      <Group justify="space-between" mt="md" mb="xs">
        <Text fw={500}>{trail.title}</Text>
        <Badge color="pink">On Sale</Badge>
      </Group>

      <Text size="sm" c="dimmed">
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
