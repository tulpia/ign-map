export interface AvisUser {
  id: number;
  name: string;
}

export interface Avis {
  id: number;
  note: number;
  description: string | null;
  user?: AvisUser;
  created_at?: string;
}
