export const TIME_ZONE = "Europe/Minsk";

export function formatFullDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const weekday = new Intl.DateTimeFormat("ru-RU", { weekday: "short", timeZone: "UTC" })
    .format(utc)
    .replace(".", "");
  const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${capitalized}, ${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}.${year}`;
}

export function timeFromIso(value: string): string {
  const match = /T(\d{2}:\d{2})/.exec(value);
  return match?.[1] ?? value;
}

export function formatMeetingRange(startAt: string, endAt: string): string {
  return `${formatFullDate(startAt.slice(0, 10))}, ${timeFromIso(startAt)}–${timeFromIso(endAt)} (${TIME_ZONE})`;
}
