// Utils
import { ReactNode } from "react";
import { Box, Button, Group, Popover, Stack, Text } from "@mantine/core";
import { IconInfoSquare } from "@tabler/icons-react";
import { SLOPE_CLASSES } from "../../../../utils/geojson";

// Components
import {
  AidBadge,
  CutoffBadge,
  DirectionChevron,
  FinishBadge,
  KmBadge,
  StageBadge,
  StartBadge,
} from "../TrailMap/badges";

interface MapLegendProps {
  isLoop: boolean;
  hasAidStations: boolean;
  hasCutoffs: boolean;
  hasStages: boolean;
  hasProfile: boolean;
}

function LegendRow({ symbol, label }: { symbol: ReactNode; label: string }) {
  return (
    <Group gap="sm" wrap="nowrap">
      <Box w={32} style={{ display: "flex", justifyContent: "center" }}>
        {symbol}
      </Box>
      <Text size="sm">{label}</Text>
    </Group>
  );
}

// Bouton « Légende » en haut à droite de la carte
function MapLegend({ isLoop, hasAidStations, hasCutoffs, hasStages, hasProfile }: MapLegendProps) {
  return (
    <Box pos="absolute" top={12} right={12} style={{ zIndex: 3 }}>
      <Popover position="bottom-end" width={260} offset={8}>
        <Popover.Target>
          <Button size="xs" variant="default" leftSection={<IconInfoSquare size={14} />}>
            Légende
          </Button>
        </Popover.Target>
        <Popover.Dropdown p="md">
          <Stack gap="xs">
            {isLoop ? (
              <LegendRow symbol={<StartBadge loop />} label="Départ et arrivée" />
            ) : (
              <>
                <LegendRow symbol={<StartBadge />} label="Départ" />
                <LegendRow symbol={<FinishBadge />} label="Arrivée" />
              </>
            )}
            <LegendRow symbol={<DirectionChevron />} label="Sens de parcours" />
            <LegendRow symbol={<KmBadge km={5} />} label="Repère kilométrique" />
            {hasAidStations && (
              <>
                <LegendRow symbol={<AidBadge full={false} />} label="Ravitaillement eau" />
                <LegendRow symbol={<AidBadge full />} label="Ravitaillement complet" />
              </>
            )}
            {hasCutoffs && <LegendRow symbol={<CutoffBadge />} label="Barrière horaire" />}
            {hasStages && <LegendRow symbol={<StageBadge />} label="Fin d'étape" />}
          </Stack>

          {hasProfile && (
            <>
              <Text size="xs" tt="uppercase" fw={600} c="dimmed" mt="md" mb="xs">
                Pente du profil
              </Text>
              <Stack gap={4}>
                {SLOPE_CLASSES.map((c) => (
                  <LegendRow
                    key={c.min}
                    symbol={<Box w={18} h={12} bg={c.color} />}
                    label={c.label}
                  />
                ))}
              </Stack>
            </>
          )}
        </Popover.Dropdown>
      </Popover>
    </Box>
  );
}

export default MapLegend;
