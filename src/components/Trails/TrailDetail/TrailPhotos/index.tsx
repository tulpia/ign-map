// Utils
import { useState } from "react";
import { Button, Grid, Image, SimpleGrid, Stack, UnstyledButton, useMatches } from "@mantine/core";
import { IconPhoto } from "@tabler/icons-react";

// Components
import PhotoAlbum from "./PhotoAlbum";

interface TrailPhotosProps {
  images: string[];
  title: string;
}

interface PhotoProps {
  src: string;
  alt: string;
  height: number | string;
  onOpen: () => void;
}

function Photo({ src, alt, height, onOpen }: PhotoProps) {
  return (
    <UnstyledButton onClick={onOpen} w="100%" h={height} aria-label={`Agrandir : ${alt}`}>
      <Image src={src} alt={alt} h={height} w="100%" fit="cover" radius={0} />
    </UnstyledButton>
  );
}

const GAP = 8;

// Mosaïque : une grande photo (8 colonnes) et jusqu'à deux petites empilées (4 colonnes) ; sur mobile, les petites passent dessous, côte à côte.
// Au-delà de 3 photos, « Voir l'album » ouvre la modale carrousel. Cliquer une photo l'y ouvre aussi.
function TrailPhotos({ images, title }: TrailPhotosProps) {
  const [albumSlide, setAlbumSlide] = useState<number | null>(null);
  // Mobile : grande photo moins haute, petites côte à côte en dessous
  const largeHeight = useMatches({ base: 240, sm: 360 });
  const isDesktop = useMatches({ base: false, sm: true });

  const [first, ...rest] = images;
  if (!first) return null;
  const small = rest.slice(0, 2);
  const smallHeight = !isDesktop ? 120 : small.length === 2 ? (largeHeight - GAP) / 2 : largeHeight;

  return (
    <Stack gap="sm">
      <Grid gutter={GAP}>
        <Grid.Col span={{ base: 12, sm: small.length > 0 ? 8 : 12 }}>
          <Photo
            src={first}
            alt={`${title}, photo 1`}
            height={largeHeight}
            onOpen={() => {
              setAlbumSlide(0);
            }}
          />
        </Grid.Col>
        {small.length > 0 && (
          <Grid.Col span={{ base: 12, sm: 4 }}>
            <SimpleGrid cols={{ base: 2, sm: 1 }} spacing={GAP} verticalSpacing={GAP}>
              {small.map((src, index) => (
                <Photo
                  key={src}
                  src={src}
                  alt={`${title}, photo ${String(index + 2)}`}
                  height={smallHeight}
                  onOpen={() => {
                    setAlbumSlide(index + 1);
                  }}
                />
              ))}
            </SimpleGrid>
          </Grid.Col>
        )}
      </Grid>

      {images.length > 3 && (
        <Button
          variant="outline"
          leftSection={<IconPhoto size={16} />}
          onClick={() => {
            setAlbumSlide(0);
          }}
          style={{ alignSelf: "flex-start" }}
        >
          Voir l&apos;album ({images.length} photos)
        </Button>
      )}

      <PhotoAlbum
        images={images}
        title={title}
        opened={albumSlide !== null}
        initialSlide={albumSlide ?? 0}
        onClose={() => {
          setAlbumSlide(null);
        }}
      />
    </Stack>
  );
}

export default TrailPhotos;
