// Utils
import { Group, Image, Text, Stack } from "@mantine/core";
import { IconRoute, IconTrekking, IconTrendingUp } from "@tabler/icons-react";
import { Link } from "@tanstack/react-router";

// Utils
import { formatKm } from "../../../utils/trail";

// Enums
import { TRAIL_TECHNICITY_LABELS } from "../../../api/trails/trails.enums";

// Interfaces
import { Trail as TrailInterface } from "../../../api/trails/trails";

// Styling
import classes from "./Trail.module.css";

function Trail({ trail }: { trail: TrailInterface }) {
  return (
    <Link to="/trails/$postId" className={classes.link} params={{ postId: String(trail.id) }}>
      <Group gap="sm">
        <Image src={trail.images[0]} h={100} w={100} radius={0} />
        <Stack justify="center" gap="xs">
          <Text fw={700}>{trail.title}</Text>
          <Group gap="sm">
            <Text className={classes.trailIcon}>
              <IconRoute />
              <span>{formatKm(trail.stats.distance)} km</span>
            </Text>
            <Text className={classes.trailIcon}>
              <IconTrendingUp />
              <span>{trail.stats.denivele}m</span>
            </Text>
            <Text className={classes.trailIcon}>
              <IconTrekking />
              <span>{TRAIL_TECHNICITY_LABELS[trail.stats.technicity]}</span>
            </Text>
          </Group>
        </Stack>
      </Group>
    </Link>
  );
}

export default Trail;
