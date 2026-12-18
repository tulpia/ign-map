// Utils
import { Affix, Box, Group, Paper } from "@mantine/core";

// Components
import FavoriteButton from "../FavoriteButton";
import GpxButton from "../GpxButton";
import ShareButton from "../ShareButton";

// Interfaces
import { Trail } from "../../../../api/trails/trails";

// Actions de la fiche : Favori, Partage, GPX.
// En ligne à droite du titre sur desktop, barre collante en bas de l'écran sur mobile.
function TrailActions({ trail }: { trail: Trail }) {
  return (
    <>
      <Group gap="xs" visibleFrom="sm" wrap="nowrap">
        <FavoriteButton trailId={trail.id} />
        <ShareButton title={trail.title} />
        <GpxButton trailId={trail.id} />
      </Group>

      <Affix position={{ bottom: 0, left: 0, right: 0 }} hiddenFrom="sm">
        <Paper
          p="sm"
          radius={0}
          style={{ borderTop: "1px solid var(--mantine-color-default-border)" }}
        >
          <Group gap="xs" grow wrap="nowrap">
            <FavoriteButton trailId={trail.id} fullWidth />
            <ShareButton title={trail.title} fullWidth />
            <GpxButton trailId={trail.id} fullWidth />
          </Group>
        </Paper>
      </Affix>
      {/* Réserve la hauteur de la barre collante pour ne pas masquer le bas de la page */}
      <Box h={64} hiddenFrom="sm" aria-hidden />
    </>
  );
}

export default TrailActions;
