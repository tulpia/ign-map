// Utils
import { useMutation, UseMutationResult, useQueryClient } from "@tanstack/react-query";

// Requests
import { addTrailToList, createList, getLists, removeTrailFromList } from "./lists.service";

// Interfaces
import { TrailList } from "./lists";

export const LISTS_QUERY_KEY = ["lists"] as const;

// READ
export const listsQuery = () => ({
  queryKey: LISTS_QUERY_KEY,
  queryFn: getLists,
  retry: false,
});

// Each mutation returns the updated list: write it into the cache so the UI follows at once
const replaceList = (lists: TrailList[] | undefined, list: TrailList) => {
  if (!lists) return [list];
  const exists = lists.some((l) => l.id === list.id);
  return exists ? lists.map((l) => (l.id === list.id ? list : l)) : [...lists, list];
};

// CREATE
export const useListCreate = (): UseMutationResult<TrailList, Error, string> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => createList(name),
    onSuccess: (list) => {
      queryClient.setQueryData<TrailList[]>(LISTS_QUERY_KEY, (lists) => replaceList(lists, list));
    },
  });
};

// UPDATE: add or remove one trail
export interface ListTrailToggle {
  listId: number;
  trailId: number;
  add: boolean;
}

export const useListTrailToggle = (): UseMutationResult<TrailList, Error, ListTrailToggle> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listId, trailId, add }: ListTrailToggle) =>
      add ? addTrailToList(listId, trailId) : removeTrailFromList(listId, trailId),
    onSuccess: (list) => {
      queryClient.setQueryData<TrailList[]>(LISTS_QUERY_KEY, (lists) => replaceList(lists, list));
    },
  });
};
