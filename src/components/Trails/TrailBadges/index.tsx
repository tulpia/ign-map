// Utils
import { Badge, Group } from "@mantine/core";

// Enums
import { TRAIL_TECHNICITY_LABELS } from "../../../api/trails/trails.enums";

// Utils
import { formatRaceDate } from "../../../utils/trail";

// Interfaces
import { Trail } from "../../../api/trails/trails";

// Badges technicité / course / fastpack d'un trail
function TrailBadges({ trail }: { trail: Trail }) {
  return (
    <Group gap={6}>
      <Badge variant="outline" color="gray" radius={0}>
        {TRAIL_TECHNICITY_LABELS[trail.stats.technicity]}
      </Badge>
      {trail.is_race && trail.race && (
        <Badge color="red" radius={0}>
          Course · {formatRaceDate(trail.race.start_at)}
        </Badge>
      )}
      {trail.is_fastpack && trail.stages && (
        <Badge color="dark" radius={0}>
          Fastpack · {trail.stages.length} j
        </Badge>
      )}
    </Group>
  );
}

export default TrailBadges;
