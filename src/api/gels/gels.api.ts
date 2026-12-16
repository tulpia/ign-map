// Requests
import { getGels } from "./gels.service";

// READ : le catalogue change rarement, on le garde en cache 1 h
export const gelsQuery = () => ({
  queryKey: ["gels"] as const,
  queryFn: getGels,
  staleTime: 60 * 60 * 1000,
  retry: false,
});
