// Utils
import { createFileRoute, useParams } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";

// Components
import TrailDetail from "../../../components/Trails/TrailDetail";

// Api / query options
import { trailQuery } from "../../../api/trails/trails.api";

function RouteComponent() {
  const params = useParams({ from: "/trails/$postId/" });
  const { postId } = params;
  const id = parseInt(String(postId), 10);

  const { data: trail } = useSuspenseQuery(trailQuery(id));

  return <TrailDetail trail={trail} />;
}

export const Route = createFileRoute("/trails/$postId/")({
  component: RouteComponent,
  loader: ({ context: { queryClient }, params: { postId } }) =>
    queryClient.ensureQueryData(trailQuery(parseInt(postId, 10))),
});
