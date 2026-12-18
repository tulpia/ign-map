// Formatage des données trail (dates, durées, km-effort)

const pad = (n: number) => String(n).padStart(2, "0");

// Date locale -> "YYYY-MM-DD" (sans décalage UTC)
export const toLocalDateString = (date: Date | null): string | null => {
  if (!date) return null;
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

// ISO (API) -> "YYYY-MM-DDTHH:mm" pour un <input type="datetime-local">
export const toDateTimeLocal = (iso: string | null | undefined): string => {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return `${toLocalDateString(date) ?? ""}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

// 185 -> "3 h 05"
export const formatDuration = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return h > 0 ? `${String(h)} h ${pad(m)}` : `${String(m)} min`;
};

// Date de course lisible : "dim. 10 mai 2027"
export const formatRaceDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
