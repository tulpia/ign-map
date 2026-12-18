// Gel énergétique du catalogue (GET /gels). null = valeur non publiée par la marque.
export interface Gel {
  id: number;
  brand: string;
  name: string;
  carbs_g: number;
  sodium_mg: number | null;
  caffeine_mg: number;
  weight_g: number | null;
  volume_ml: number | null;
  source_url: string | null;
  checked_at: string | null;
}
