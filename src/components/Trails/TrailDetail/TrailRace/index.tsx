// Utils
import { Anchor, Text } from "@mantine/core";

// Utils
import { formatRaceDate } from "../../../../utils/trail";

// Interfaces
import { TrailRace as TrailRaceInterface } from "../../../../api/trails/trails";

// Bloc course : date de départ, fin, site officiel
function TrailRace({ race }: { race: TrailRaceInterface }) {
  return (
    <>
      <Text>
        Départ le {formatRaceDate(race.start_at)} à{" "}
        {new Date(race.start_at).toLocaleTimeString("fr-FR", {
          hour: "2-digit",
          minute: "2-digit",
        })}
        {race.end_at && `, fin le ${formatRaceDate(race.end_at)}`}
      </Text>
      {race.url && (
        <Anchor href={race.url} target="_blank" rel="noreferrer">
          Site de la course
        </Anchor>
      )}
    </>
  );
}

export default TrailRace;
