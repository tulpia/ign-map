// Utils
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Combobox, Group, Loader, Text, TextInput, useCombobox } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { IconMapPin, IconSearch } from "@tabler/icons-react";

// Hooks
import { useQueryMapState } from "../../../../hooks/useQueryMapState";

// Api / Services
import { placesQuery, PLACE_SEARCH_MIN_LENGTH } from "../../../../api/geocoding/geocoding.api";

// Types / Interfaces
import { PlaceSearchBias, PlaceSuggestion } from "../../../../api/geocoding/geocoding";

interface PlaceSearchProps {
  onSelect: (place: PlaceSuggestion) => void;
}

function PlaceSearch({ onSelect }: PlaceSearchProps) {
  const combobox = useCombobox({
    onDropdownClose: () => {
      combobox.resetSelectedOption();
    },
  });
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebouncedValue(search, 300);
  const { latMin, latMax, lngMin, lngMax } = useQueryMapState();

  // Point de référence (centre de la carte), figé au moment de la frappe
  // pour ne pas relancer la recherche à chaque déplacement de la carte
  const [bias, setBias] = useState<PlaceSearchBias | null>(null);
  // Libellé du lieu choisi : inutile de relancer une recherche dessus
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);

  const hasQuery =
    debouncedSearch.trim().length >= PLACE_SEARCH_MIN_LENGTH && debouncedSearch !== selectedLabel;
  const {
    data: places,
    isFetching,
    isError,
  } = useQuery({
    ...placesQuery(debouncedSearch, bias),
    enabled: hasQuery,
  });

  const suggestions = hasQuery ? (places ?? []) : [];

  const handleSubmit = (id: string) => {
    const place = suggestions.find((item) => item.id === id);

    if (place) {
      setSearch(place.label);
      setSelectedLabel(place.label);
      onSelect(place);
    }
    combobox.closeDropdown();
  };

  return (
    <Combobox store={combobox} onOptionSubmit={handleSubmit}>
      <Combobox.Target>
        <TextInput
          label="Rechercher un lieu"
          placeholder="Commune, sommet, lac…"
          w={320}
          value={search}
          leftSection={<IconSearch size={16} />}
          rightSection={isFetching && hasQuery ? <Loader size={16} /> : null}
          onChange={(event) => {
            setSearch(event.currentTarget.value);
            setBias({ lat: (latMin + latMax) / 2, lng: (lngMin + lngMax) / 2 });
            combobox.openDropdown();
            combobox.updateSelectedOptionIndex();
          }}
          onClick={() => {
            combobox.openDropdown();
          }}
          onFocus={() => {
            combobox.openDropdown();
          }}
          onBlur={() => {
            combobox.closeDropdown();
          }}
        />
      </Combobox.Target>

      <Combobox.Dropdown hidden={!hasQuery}>
        <Combobox.Options>
          {suggestions.map((place) => (
            <Combobox.Option value={place.id} key={place.id}>
              <Group gap="xs" wrap="nowrap">
                <IconMapPin size={16} style={{ flexShrink: 0 }} />
                <div>
                  <Text size="sm">{place.label}</Text>
                  {place.kind && (
                    <Text size="xs" c="dimmed">
                      {place.kind}
                    </Text>
                  )}
                </div>
              </Group>
            </Combobox.Option>
          ))}

          {hasQuery && !isFetching && !isError && suggestions.length === 0 && (
            <Combobox.Empty>Aucun lieu trouvé</Combobox.Empty>
          )}
          {hasQuery && isError && (
            <Combobox.Empty>La recherche IGN est indisponible</Combobox.Empty>
          )}
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}

export default PlaceSearch;
