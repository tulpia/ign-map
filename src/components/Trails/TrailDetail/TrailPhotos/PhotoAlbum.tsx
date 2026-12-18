// Utils
import { Image, Modal } from "@mantine/core";
import { Carousel } from "@mantine/carousel";

interface PhotoAlbumProps {
  images: string[];
  title: string;
  opened: boolean;
  // Photo affichée à l'ouverture
  initialSlide: number;
  onClose: () => void;
}

// Album plein écran : carrousel de toutes les photos du trail
function PhotoAlbum({ images, title, opened, initialSlide, onClose }: PhotoAlbumProps) {
  return (
    <Modal opened={opened} onClose={onClose} fullScreen title={title} radius={0}>
      <Carousel
        initialSlide={initialSlide}
        withIndicators
        emblaOptions={{ loop: true }}
        height="calc(100dvh - 120px)"
      >
        {images.map((src, index) => (
          <Carousel.Slide key={src}>
            <Image
              src={src}
              alt={`${title}, photo ${String(index + 1)}`}
              h="100%"
              fit="contain"
              radius={0}
            />
          </Carousel.Slide>
        ))}
      </Carousel>
    </Modal>
  );
}

export default PhotoAlbum;
