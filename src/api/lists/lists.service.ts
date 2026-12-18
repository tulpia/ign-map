// Utils
import { axios } from "../axios";

// Interfaces
import { TrailList } from "./lists";

// READ
export const getLists = async (): Promise<TrailList[]> =>
  axios.get<TrailList[]>("/lists").then((res) => res.data);

// CREATE
export const createList = async (name: string): Promise<TrailList> =>
  axios.post<TrailList>("/lists", { name }).then((res) => res.data);

// Add one trail to a list (idempotent)
export const addTrailToList = async (listId: number, trailId: number): Promise<TrailList> =>
  axios
    .post<TrailList>(`/lists/${String(listId)}/trails/${String(trailId)}`)
    .then((res) => res.data);

// Remove one trail from a list
export const removeTrailFromList = async (listId: number, trailId: number): Promise<TrailList> =>
  axios
    .delete<TrailList>(`/lists/${String(listId)}/trails/${String(trailId)}`)
    .then((res) => res.data);
