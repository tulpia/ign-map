// Utils
import { Anchor, Group, Paper, ScrollArea } from "@mantine/core";

export interface SectionLink {
  id: string;
  label: string;
}

// Navigation par ancres entre les blocs de la fiche, sur mobile uniquement.
// Collante sous le header ; chaque PR ajoute ses blocs à la liste (Carte, Conditions, Avis…).
function SectionNav({ sections }: { sections: SectionLink[] }) {
  return (
    <Paper
      hiddenFrom="sm"
      radius={0}
      py="xs"
      pos="sticky"
      top="var(--app-shell-header-offset, 0px)"
      style={{ zIndex: 2, borderBottom: "1px solid var(--mantine-color-default-border)" }}
    >
      <ScrollArea type="never">
        <Group gap="lg" wrap="nowrap" component="nav" aria-label="Sections de la fiche">
          {sections.map((section) => (
            <Anchor
              key={section.id}
              href={`#${section.id}`}
              size="sm"
              fw={600}
              c="dimmed"
              style={{ whiteSpace: "nowrap" }}
            >
              {section.label}
            </Anchor>
          ))}
        </Group>
      </ScrollArea>
    </Paper>
  );
}

export default SectionNav;
