// Utils
import { Button } from "@mantine/core";
import { IconDownload } from "@tabler/icons-react";

const apiUrl = String(import.meta.env.VITE_API_URL);

interface GpxButtonProps {
  trailId: number;
  // Bouton pleine largeur (barre d'actions mobile)
  fullWidth?: boolean;
}

// Téléchargement du tracé : GET /trails/{id}/gpx
function GpxButton({ trailId, fullWidth }: GpxButtonProps) {
  return (
    <Button
      component="a"
      href={`${apiUrl}/trails/${String(trailId)}/gpx`}
      leftSection={<IconDownload size={16} />}
      variant="outline"
      fullWidth={fullWidth}
    >
      GPX
    </Button>
  );
}

GpxButton.defaultProps = {
  fullWidth: false,
};

export default GpxButton;
