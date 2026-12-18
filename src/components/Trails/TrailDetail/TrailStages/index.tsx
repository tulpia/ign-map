// Utils
import { Table } from "@mantine/core";

// Utils
import { formatKm } from "../../../../utils/trail";

// Enums
import { FASTPACK_SLEEP_LABELS } from "../../../../api/trails/trails.enums";

// Interfaces
import { TrailStage } from "../../../../api/trails/trails";

// Étapes d'un fastpack (les stats par étape arrivent avec la PR 11)
function TrailStages({ stages }: { stages: TrailStage[] }) {
  return (
    <Table.ScrollContainer minWidth={420}>
      <Table>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>Étape</Table.Th>
            <Table.Th>Km</Table.Th>
            <Table.Th>Nuit</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {stages.map((stage, index) => {
            const previousKm = index > 0 ? (stages[index - 1]?.end_km ?? 0) : 0;
            return (
              <Table.Tr key={`${stage.name}-${String(stage.end_km)}`}>
                <Table.Td>{stage.name}</Table.Td>
                <Table.Td>
                  {formatKm(stage.end_km - previousKm)} km (fin au km {formatKm(stage.end_km)})
                </Table.Td>
                <Table.Td>
                  {stage.sleep_type ? FASTPACK_SLEEP_LABELS[stage.sleep_type] : "-"}
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
}

export default TrailStages;
