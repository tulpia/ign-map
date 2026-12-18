// Utils
import { Button } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconShare } from "@tabler/icons-react";

interface ShareButtonProps {
  title: string;
  // Bouton pleine largeur (barre d'actions mobile)
  fullWidth?: boolean;
}

// Partage de l'URL courante : feuille de partage native si le navigateur en a une (mobile),
// sinon copie du lien dans le presse-papiers avec une notification.
function ShareButton({ title, fullWidth }: ShareButtonProps) {
  const handleShare = async () => {
    const url = window.location.href;

    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        // Partage annulé par l'utilisateur : rien à faire
        if (error instanceof DOMException && error.name === "AbortError") return;
        // Autre échec (contexte non autorisé…) : on retombe sur la copie
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      notifications.show({ message: "Lien copié dans le presse-papiers" });
    } catch {
      // Presse-papiers refusé (HTTP, permissions) : on affiche le lien à copier à la main
      notifications.show({ color: "red", title: "Copie impossible", message: url });
    }
  };

  return (
    <Button
      variant="outline"
      leftSection={<IconShare size={16} />}
      fullWidth={fullWidth}
      onClick={() => {
        handleShare().catch(() => undefined);
      }}
    >
      Partager
    </Button>
  );
}

ShareButton.defaultProps = {
  fullWidth: false,
};

export default ShareButton;
