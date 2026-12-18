// Utils
import { Stack } from "@mantine/core";

// Components
import GelCalculator from "../GelCalculator";
import GoToStartLink from "./GoToStartLink";
import SectionNav, { SectionLink } from "./SectionNav";
import TrailDescription from "./TrailDescription";
import TrailMap from "./TrailMap";
import TrailPhotos from "./TrailPhotos";
import TrailRace from "./TrailRace";
import TrailSection from "./TrailSection";
import TrailStages from "./TrailStages";
import TrailStatsBar from "./TrailStatsBar";
import TrailTitle from "./TrailTitle";

// Interfaces
import { Trail } from "../../../api/trails/trails";

// Fiche d'un trail, dans l'ordre de docs/PLAN-fiche-trail.md §1.
// Blocs à venir : bandeau conditions et météo (PR 6),
// avis (PR 5), « Préparer ma sortie » (PR 8, remplace le plan glucides seul).
function TrailDetail({ trail }: { trail: Trail }) {
  const { stats } = trail;
  const hasStages = trail.is_fastpack && trail.stages && trail.stages.length > 0;

  const sections: SectionLink[] = [
    { id: "carte", label: "Carte" },
    { id: "stats", label: "Stats" },
    ...(trail.is_race && trail.race ? [{ id: "course", label: "Course" }] : []),
    ...(hasStages ? [{ id: "etapes", label: "Étapes" }] : []),
    { id: "preparer", label: "Préparer" },
    { id: "description", label: "Description" },
    ...(trail.images.length > 0 ? [{ id: "photos", label: "Photos" }] : []),
  ];

  // miw 0 : dans le main flex de l'AppShell, sans ça le tableau des étapes élargit la page sur mobile
  return (
    <Stack p="md" maw={1100} w="100%" miw={0} mx="auto" gap="xl">
      <TrailTitle trail={trail} />
      <SectionNav sections={sections} />

      <TrailSection id="carte">
        <TrailMap trail={trail} />
      </TrailSection>

      <TrailSection id="stats">
        <TrailStatsBar stats={stats} />
      </TrailSection>

      {trail.is_race && trail.race && (
        <TrailSection id="course" title="Course">
          <TrailRace race={trail.race} />
        </TrailSection>
      )}

      {hasStages && trail.stages && (
        <TrailSection id="etapes" title="Étapes">
          <TrailStages stages={trail.stages} />
        </TrailSection>
      )}

      <TrailSection id="preparer" title="Préparer ma sortie">
        <GelCalculator estimatedTime={stats.estimated_time} />
      </TrailSection>

      <TrailSection id="description" title="Description">
        <TrailDescription description={trail.description} />
        <GoToStartLink latitude={stats.latitude} longitude={stats.longitude} />
      </TrailSection>

      {trail.images.length > 0 && (
        <TrailSection id="photos" title="Photos">
          <TrailPhotos images={trail.images} title={trail.title} />
        </TrailSection>
      )}
    </Stack>
  );
}

export default TrailDetail;
