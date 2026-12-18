// Utils
import { Table, Text } from "@mantine/core";
import { Climb } from "../../../../utils/geojson";
import { formatKm } from "../../../../utils/trail";

interface TrailClimbsProps {
  climbs: Climb[];
  // Survol d'une ligne : met la montée en avant sur le profil
  onHighlight: (climb: Climb | null) => void;
}

// Montées principales (plus de 100 m de D+ continu), dans l'ordre du parcours
function TrailClimbs({ climbs, onHighlight }: TrailClimbsProps) {
  if (climbs.length === 0) {
    return (
      <Text size="sm" c="dimmed">
        Pas de montée de plus de 100 m de D+.
      </Text>
    );
  }

  return (
    <Table.ScrollContainer minWidth={480}>
      <Table verticalSpacing={6} highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Montée</Table.Th>
            <Table.Th>Du km au km</Table.Th>
            <Table.Th ta="right">D+</Table.Th>
            <Table.Th ta="right">Longueur</Table.Th>
            <Table.Th ta="right">Pente moy.</Table.Th>
            <Table.Th ta="right">Sommet</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {climbs.map((climb, i) => (
            <Table.Tr
              key={climb.startIndex}
              onMouseEnter={() => {
                onHighlight(climb);
              }}
              onMouseLeave={() => {
                onHighlight(null);
              }}
            >
              <Table.Td fw={600}>{i + 1}</Table.Td>
              <Table.Td>
                {formatKm(climb.startKm)} → {formatKm(climb.endKm)}
              </Table.Td>
              <Table.Td ta="right">+{climb.gain.toLocaleString("fr-FR")} m</Table.Td>
              <Table.Td ta="right">{formatKm(climb.endKm - climb.startKm)} km</Table.Td>
              <Table.Td ta="right">{climb.grade.toLocaleString("fr-FR")} %</Table.Td>
              <Table.Td ta="right">{climb.topEle.toLocaleString("fr-FR")} m</Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}

export default TrailClimbs;
