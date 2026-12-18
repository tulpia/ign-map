// Utils
import { ReactNode } from "react";
import { Divider, Stack, Title } from "@mantine/core";

interface TrailSectionProps {
  // Ancre utilisée par la navigation de sections (SectionNav)
  id: string;
  title?: string;
  children: ReactNode;
}

// Bloc de la fiche : filet fin au-dessus, titre en petites capitales, ancre
function TrailSection({ id, title, children }: TrailSectionProps) {
  return (
    <Stack component="section" id={id} gap="sm" style={{ scrollMarginTop: 96 }}>
      <Divider />
      {title && (
        <Title order={2} size="h4" tt="uppercase" c="dimmed" fw={600} lts="0.04em">
          {title}
        </Title>
      )}
      {children}
    </Stack>
  );
}

TrailSection.defaultProps = {
  title: undefined,
};

export default TrailSection;
