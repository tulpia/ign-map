// Utils
import { Text } from "@mantine/core";

// Description du trail, retours à la ligne conservés
function TrailDescription({ description }: { description: string }) {
  return (
    <Text className="swiss-measure" style={{ whiteSpace: "pre-line" }}>
      {description}
    </Text>
  );
}

export default TrailDescription;
