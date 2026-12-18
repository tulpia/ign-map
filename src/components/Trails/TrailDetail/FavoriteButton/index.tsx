// Utils
import { FormEvent, useState } from "react";
import {
  ActionIcon,
  Button,
  Checkbox,
  Group,
  Loader,
  Popover,
  Stack,
  Text,
  TextInput,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { IconHeart, IconHeartFilled, IconPlus } from "@tabler/icons-react";
import { useQuery } from "@tanstack/react-query";

// Components
import Login from "../../../Header/Login";

// Hooks
import { useAuth } from "../../../../hooks/useAuth";

// Api / Services
import { listsQuery, useListCreate, useListTrailToggle } from "../../../../api/lists/lists.api";

interface FavoriteButtonProps {
  trailId: number;
  // Bouton pleine largeur (barre d'actions mobile)
  fullWidth?: boolean;
}

const notifyError = () => {
  notifications.show({ color: "red", message: "La liste n'a pas pu être mise à jour" });
};

// Favori = les listes de l'utilisateur (docs/PLAN-fiche-trail.md §3) : un popover avec ses listes à
// cocher et un champ pour en créer une. Icône pleine si le trail est dans au moins une liste.
// Non connecté : ouvre la modale de connexion.
function FavoriteButton({ trailId, fullWidth }: FavoriteButtonProps) {
  const { isAuthenticated } = useAuth();
  const [opened, setOpened] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [newName, setNewName] = useState("");

  const { data: lists, isPending } = useQuery({ ...listsQuery(), enabled: isAuthenticated });
  const toggle = useListTrailToggle();
  const create = useListCreate();

  const isFavorite = Boolean(lists?.some((list) => list.trails.some((t) => t.id === trailId)));
  const Icon = isFavorite ? IconHeartFilled : IconHeart;

  const handleCreate = (event: FormEvent) => {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;
    // Une liste créée depuis la fiche contient d'emblée ce trail
    create.mutate(name, {
      onSuccess: (list) => {
        setNewName("");
        toggle.mutate({ listId: list.id, trailId, add: true }, { onError: notifyError });
      },
      onError: notifyError,
    });
  };

  const button = (
    <Button
      variant={isFavorite ? "filled" : "outline"}
      leftSection={<Icon size={16} />}
      fullWidth={fullWidth}
      aria-pressed={isFavorite}
      onClick={() => {
        if (isAuthenticated) {
          setOpened((o) => !o);
        } else {
          setLoginOpen(true);
        }
      }}
    >
      Favori
    </Button>
  );

  if (!isAuthenticated) {
    return (
      <>
        {button}
        <Login loginOpen={loginOpen} setLoginOpen={setLoginOpen} />
      </>
    );
  }

  return (
    <Popover opened={opened} onChange={setOpened} position="bottom-end" width={280} withinPortal>
      <Popover.Target>{button}</Popover.Target>

      <Popover.Dropdown p="md">
        <Text size="xs" tt="uppercase" fw={600} c="dimmed" mb="xs">
          Mes listes
        </Text>

        {isPending ? (
          <Loader size="sm" />
        ) : (
          <Stack gap="xs">
            {lists?.length === 0 && (
              <Text size="sm" c="dimmed">
                Aucune liste pour l&apos;instant.
              </Text>
            )}
            {lists?.map((list) => {
              const checked = list.trails.some((t) => t.id === trailId);
              const busy = toggle.isPending && toggle.variables.listId === list.id;
              return (
                <Checkbox
                  key={list.id}
                  label={list.name}
                  checked={checked}
                  disabled={busy}
                  onChange={() => {
                    toggle.mutate(
                      { listId: list.id, trailId, add: !checked },
                      { onError: notifyError }
                    );
                  }}
                />
              );
            })}
          </Stack>
        )}

        <form onSubmit={handleCreate}>
          <Group gap="xs" mt="md" wrap="nowrap" align="flex-end">
            <TextInput
              size="xs"
              style={{ flex: 1 }}
              placeholder="Nouvelle liste"
              aria-label="Nom de la nouvelle liste"
              maxLength={255}
              value={newName}
              onChange={(event) => {
                setNewName(event.currentTarget.value);
              }}
            />
            <ActionIcon
              type="submit"
              size="input-xs"
              variant="filled"
              aria-label="Créer la liste"
              loading={create.isPending}
              disabled={!newName.trim()}
            >
              <IconPlus size={14} />
            </ActionIcon>
          </Group>
        </form>
      </Popover.Dropdown>
    </Popover>
  );
}

FavoriteButton.defaultProps = {
  fullWidth: false,
};

export default FavoriteButton;
