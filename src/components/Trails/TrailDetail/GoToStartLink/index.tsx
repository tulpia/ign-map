// Utils
import { Anchor, Group, Text } from "@mantine/core";
import { IconMapPin } from "@tabler/icons-react";

interface GoToStartLinkProps {
  latitude: number;
  longitude: number;
}

// Itinéraire vers le point de départ. Une URL Google Maps « dir » ouvre l'app
// de navigation sur Android comme sur iOS (le schéma geo: n'existe pas sur iOS).
function GoToStartLink({ latitude, longitude }: GoToStartLinkProps) {
  const destination = `${String(latitude)},${String(longitude)}`;

  return (
    <Group gap={6}>
      <IconMapPin size={18} />
      <Anchor
        href={`https://www.google.com/maps/dir/?api=1&destination=${destination}`}
        target="_blank"
        rel="noreferrer"
      >
        Aller au départ
      </Anchor>
      <Text size="sm" c="dimmed">
        ({latitude.toFixed(5)}, {longitude.toFixed(5)})
      </Text>
    </Group>
  );
}

export default GoToStartLink;
