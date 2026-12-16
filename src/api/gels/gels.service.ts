// Utils
import { axios } from "../axios";

// Interfaces
import { Gel } from "./gels";

// READ
export const getGels = async (): Promise<Gel[]> =>
  axios.get<{ data: Gel[] }>("/gels").then((res) => res.data.data);
