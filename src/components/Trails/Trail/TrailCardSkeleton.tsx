// Utils (external libraries)
import { Card, Group, Skeleton, Stack } from "@mantine/core";

function TrailCardSkeleton() {
  return (
    <Card padding="lg" withBorder mb="sm">
      <Card.Section>
        <Skeleton height={160} />
      </Card.Section>

      <Group justify="space-between" mt="md" mb="xs">
        <Skeleton height={20} width="60%" />
        <Skeleton height={20} width="20%" />
      </Group>

      <Stack gap="xs">
        <Skeleton height={15} width="100%" />
        <Skeleton height={15} width="90%" />
        <Skeleton height={15} width="70%" />
      </Stack>
    </Card>
  );
}

TrailCardSkeleton.defaultProps = {};

export default TrailCardSkeleton;
