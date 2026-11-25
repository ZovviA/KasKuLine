// * Menghasilkan tanggal Senin di zona waktu Indonesia sebagai identitas periode pembayaran.
export function weekStart(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value || "0";
  const year = Number(value("year"));
  const month = Number(value("month"));
  const dayOfMonth = Number(value("day"));
  const weekday = value("weekday");
  const daysSinceMonday = weekday === "Sun" ? 6 : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  const monday = new Date(Date.UTC(year, month - 1, dayOfMonth - Math.max(0, daysSinceMonday)));
  return `${monday.getUTCFullYear()}-${String(monday.getUTCMonth() + 1).padStart(2, "0")}-${String(monday.getUTCDate()).padStart(2, "0")}`;
}

// * Menghasilkan hari Minggu sebagai hari terakhir pembayaran pada periode aktif.
export function weekEnd(date = new Date()) {
  const [year, month, day] = weekStart(date).split("-").map(Number);
  const sunday = new Date(Date.UTC(year, month - 1, day + 6));
  return `${sunday.getUTCFullYear()}-${String(sunday.getUTCMonth() + 1).padStart(2, "0")}-${String(sunday.getUTCDate()).padStart(2, "0")}`;
}
