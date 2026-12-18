// Utils
import { useState } from "react";
import {
  Box,
  Checkbox,
  Divider,
  Popover,
  SimpleGrid,
  Slider,
  Stack,
  Switch,
  Text,
  Tooltip,
  UnstyledButton,
} from "@mantine/core";
import {
  BASE_LAYER_IDS,
  BASE_LAYERS,
  BaseLayerId,
  layerThumbnail,
  OVERLAY_IDS,
  OVERLAYS,
} from "../layers";

// Types / Interfaces
import type { MapLayersState } from "../../../hooks/useMapLayers";

// Assets
import classes from "./LayerSwitcher.module.css";

interface LayerSwitcherProps {
  layers: MapLayersState;
  // Décalage vers le haut, en px (ex. au-dessus du profil altimétrique de la fiche)
  bottomOffset?: number;
}

interface ThumbnailProps {
  id: BaseLayerId;
  active: boolean;
  onClick: () => void;
}

function Thumbnail({ id, active, onClick }: ThumbnailProps) {
  return (
    <UnstyledButton
      className={classes.thumbnail}
      data-active={active || undefined}
      onClick={onClick}
    >
      <img src={layerThumbnail(id)} alt="" className={classes.thumbnailImage} loading="lazy" />
      <Text size="xs" fw={active ? 600 : 400} mt={4}>
        {BASE_LAYERS[id].label}
      </Text>
    </UnstyledButton>
  );
}

// Sélecteur flottant (bas-droite) : fonds de carte, surcouches et relief 3D
function LayerSwitcher({ layers, bottomOffset = 0 }: LayerSwitcherProps) {
  const [opened, setOpened] = useState(false);
  const reliefLabel = layers.terrain ? "Repasser en 2D" : "Afficher le relief en 3D";

  return (
    <Stack
      className={classes.root}
      gap={8}
      align="flex-end"
      style={bottomOffset ? { bottom: 24 + bottomOffset } : undefined}
    >
      <Tooltip label={reliefLabel} position="left">
        <UnstyledButton
          className={classes.reliefButton}
          data-active={layers.terrain || undefined}
          aria-label={reliefLabel}
          aria-pressed={layers.terrain}
          onClick={() => {
            layers.setTerrain(!layers.terrain);
          }}
        >
          3D
        </UnstyledButton>
      </Tooltip>

      <Popover opened={opened} onChange={setOpened} position="top-end" offset={8} width={300}>
        <Popover.Target>
          <UnstyledButton
            className={classes.trigger}
            aria-label="Changer le fond de carte"
            aria-expanded={opened}
            onClick={() => {
              setOpened((o) => !o);
            }}
          >
            <img src={layerThumbnail(layers.base)} alt="" className={classes.thumbnailImage} />
            <span className={classes.triggerLabel}>Calques</span>
          </UnstyledButton>
        </Popover.Target>

        <Popover.Dropdown p="md">
          <Text size="xs" tt="uppercase" fw={600} c="dimmed" mb="xs">
            Fond de carte
          </Text>
          <SimpleGrid cols={4} spacing={8}>
            {BASE_LAYER_IDS.map((id) => (
              <Thumbnail
                key={id}
                id={id}
                active={layers.base === id}
                onClick={() => {
                  layers.setBase(id);
                }}
              />
            ))}
          </SimpleGrid>

          <Divider my="md" />

          <Text size="xs" tt="uppercase" fw={600} c="dimmed" mb="xs">
            Surcouches
          </Text>
          <Stack gap="sm">
            {OVERLAY_IDS.map((id) => {
              const active = layers.overlays.includes(id);
              return (
                <Box key={id}>
                  <Checkbox
                    label={OVERLAYS[id].label}
                    description={OVERLAYS[id].description}
                    checked={active}
                    onChange={() => {
                      layers.toggleOverlay(id);
                    }}
                  />
                  {active && (
                    <Slider
                      mt="xs"
                      ml={32}
                      size="xs"
                      min={0.1}
                      max={1}
                      step={0.05}
                      value={layers.opacity[id]}
                      label={(v) => `${String(Math.round(v * 100))} %`}
                      aria-label={`Opacité ${OVERLAYS[id].label}`}
                      onChange={(v) => {
                        layers.setOpacity(id, v);
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </Stack>

          <Divider my="md" />

          <Switch
            label="Relief 3D"
            description="Inclinez la carte avec clic droit ou Ctrl + glisser"
            checked={layers.terrain}
            onChange={(event) => {
              layers.setTerrain(event.currentTarget.checked);
            }}
          />
        </Popover.Dropdown>
      </Popover>
    </Stack>
  );
}

LayerSwitcher.defaultProps = {
  bottomOffset: 0,
};

export default LayerSwitcher;
