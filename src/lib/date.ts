const FORTALEZA_TZ = "America/Fortaleza";

const shortDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "2-digit",
  month: "long",
  timeZone: FORTALEZA_TZ,
});

const longDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: FORTALEZA_TZ,
});

export function getShortDateLabel(date = new Date()): string {
  return capitalize(shortDateFormatter.format(date));
}

export function getShortTimeLabel(date = new Date()): string {
  return new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: FORTALEZA_TZ,
  }).format(date);
}

export function getGreeting(date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      hour12: false,
      timeZone: FORTALEZA_TZ,
    }).format(date),
  );

  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function getMonthName(month: number): string {
  const date = new Date(2026, month - 1, 1);
  return capitalize(new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(date));
}

export function getFortalezaDateParam(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: FORTALEZA_TZ,
    year: "numeric",
  }).formatToParts(date);
  const byType = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${byType.year}-${byType.month}-${byType.day}`;
}

export function formatDateLabel(value: Date): string {
  return longDateFormatter.format(value);
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
