// Utils
import { Box, Group, Tooltip } from "@mantine/core";

// Enums
import {
  TRAIL_TECHNICITY_DESCRIPTIONS,
  TRAIL_TECHNICITY_LABELS,
  TrailTechnicity,
} from "../../../../api/trails/trails.enums";

const LEVELS = [
  TrailTechnicity.Roulant,
  TrailTechnicity.PeuTechnique,
  TrailTechnicity.Technique,
  TrailTechnicity.TresTechnique,
];

// 4 pastilles carrées, n remplies ; libellé et description au survol
function TechnicityDots({ technicity }: { technicity: TrailTechnicity }) {
  const label = `${TRAIL_TECHNICITY_LABELS[technicity]} : ${TRAIL_TECHNICITY_DESCRIPTIONS[technicity]}`;

  return (
    <Tooltip label={label} multiline maw={260}>
      <Group gap={4} aria-label={label} role="img" wrap="nowrap">
        {LEVELS.map((level) => (
          <Box
            key={level}
            w={12}
            h={12}
            bg={level <= technicity ? "var(--mantine-color-text)" : "transparent"}
            style={{ border: "1.5px solid var(--mantine-color-text)" }}
          />
        ))}
      </Group>
    </Tooltip>
  );
}

export default TechnicityDots;
