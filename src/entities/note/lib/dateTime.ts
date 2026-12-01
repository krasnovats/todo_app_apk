export function formatDateInput(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatTimeInput(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return "";

  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${hours}:${minutes}`;
}

export function formatTimeLabel(date: Date | null): string {
  if (!date || Number.isNaN(date.getTime())) return "Время";

  return date.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function applyDateToDateTime(
  baseDate: Date | null,
  isoDateString: string
): Date | null {
  if (!isoDateString) return null;

  const [year, month, day] = isoDateString.split("-").map(Number);
  if (!year || !month || !day) return baseDate;

  const nextDate =
    baseDate && !Number.isNaN(baseDate.getTime())
      ? new Date(baseDate.getTime())
      : new Date();

  nextDate.setFullYear(year, month - 1, day);
  return nextDate;
}

export function applyTimeToDateTime(
  baseDate: Date | null,
  hours: number,
  minutes: number
): Date {
  const nextDate =
    baseDate && !Number.isNaN(baseDate.getTime())
      ? new Date(baseDate.getTime())
      : new Date();

  nextDate.setHours(hours, minutes, 0, 0);
  return nextDate;
}