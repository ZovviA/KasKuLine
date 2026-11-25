const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

// Memformat objek Date UTC menjadi string YYYY-MM-DD
function formatUtcDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Menghasilkan tanggal Senin di zona waktu Indonesia sebagai identitas periode pembayaran
export function weekStart(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(date);

  const getPart = (type: string) =>
    parts.find((part) => part.type === type)?.value || "0";

  const year = Number(getPart("year"));
  const month = Number(getPart("month"));
  const dayOfMonth = Number(getPart("day"));
  const weekday = getPart("weekday");

  const daysSinceMonday =
    weekday === "Sun"
      ? 6
      : Math.max(0, WEEKDAYS.indexOf(weekday as (typeof WEEKDAYS)[number]));

  const monday = new Date(
    Date.UTC(year, month - 1, dayOfMonth - daysSinceMonday)
  );

  return formatUtcDate(monday);
}

// Menghasilkan hari Minggu sebagai hari terakhir pembayaran pada periode aktif
export function weekEnd(date = new Date()): string {
  const [year, month, day] = weekStart(date).split("-").map(Number);
  const sunday = new Date(Date.UTC(year, month - 1, day + 6));

  return formatUtcDate(sunday);
}