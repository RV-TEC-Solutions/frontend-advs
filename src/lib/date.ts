const shortDateFormatter = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "2-digit",
  month: "long",
  timeZone: "America/Fortaleza",
});

export function getShortDateLabel(date = new Date()): string {
  return capitalize(shortDateFormatter.format(date));
}

export function getGreeting(date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      hour12: false,
      timeZone: "America/Fortaleza",
    }).format(date),
  );

  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

export function getMonthName(month: number): string {
  const date = new Date(2026, month - 1, 1);
  return capitalize(
    new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(date),
  );
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
