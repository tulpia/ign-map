// Utils
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Flex, Stack } from "@mantine/core";

// Components
import Map from "../Map";
import Marker from "../Map/Marker";
import FlyTo from "../Map/FlyTo";
import Sidebar from "./Sidebar";
import Filters from "./Filters";

// Hooks
import { useQueryMapState } from "../../hooks/useQueryMapState";

// Interfaces
import { Trail } from "../../api/trails/trails";
import { PlaceSuggestion } from "../../api/geocoding/geocoding";

// Queries
import { trailsQuery } from "../../api/trails/trails.api";

function Explore() {
  const {
    latMin,
    latMax,
    lngMin,
    lngMax,
    technicity,
    distance,
    denivele,
    race,
    raceFrom,
    raceTo,
    sort,
    setLatMin,
    setLatMax,
    setLngMin,
    setLngMax,
  } = useQueryMapState();
  const [selectedTrail, setSelectedTrail] = useState<Trail | null>(null);
  const [selectedPlace, setSelectedPlace] = useState<PlaceSuggestion | null>(null);

  const { data: trails, isLoading } = useQuery(
    trailsQuery(
      {
        lat_min: latMin,
        lng_min: lngMin,
        lat_max: latMax,
        lng_max: lngMax,
      },
      {
        technicity,
        distance,
        denivele,
        race,
        race_from: raceFrom,
        race_to: raceTo,
      },
      sort
    )
  );

  return (
    <Stack h="100%" mah="100%" justify="flex-start" gap={0}>
      <Filters onPlaceSelect={setSelectedPlace} />

      <Flex flex={1} mih={0}>
        <Sidebar
          trails={trails}
          isLoading={isLoading}
          selectedTrail={selectedTrail}
          setSelectedTrail={setSelectedTrail}
        />
        <Flex direction="column" flex="1" h="100%">
          <Map
            style={{ flexGrow: 1, minHeight: 0 }}
            bounds={[
              [lngMin, latMin],
              [lngMax, latMax],
            ]}
            onMoveEnd={([[west, south], [east, north]]) => {
              setLatMin(south);
              setLatMax(north);
              setLngMin(west);
              setLngMax(east);
            }}
          >
            <FlyTo target={selectedPlace} />
            {trails &&
              trails.map((trail) => (
                <Marker
                  key={trail.id}
                  position={[trail.stats.latitude, trail.stats.longitude]}
                  active={selectedTrail?.id === trail.id}
                  onMouseOver={() => {
                    setSelectedTrail(trail);
                  }}
                  onMouseOut={() => {
                    setSelectedTrail(null);
                  }}
                >
                  {trail.title}
                </Marker>
              ))}
          </Map>
        </Flex>
      </Flex>
    </Stack>
  );
}

export default Explore;
