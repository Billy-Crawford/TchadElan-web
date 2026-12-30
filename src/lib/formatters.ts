const MONTHS_FR = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

export function formatFcfa(amount: number, perYear = true): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, "\u00A0");
  return perYear ? `${formatted} FCFA/an` : `${formatted} FCFA`;
}

export function formatFrenchDate(iso?: string | null): string {
  if (!iso) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return "";
  return `${day} ${MONTHS_FR[month - 1]} ${year}`;
}

export function formatConfidenceLevel(level?: string | null): string {
  switch ((level ?? "").toLowerCase().trim()) {
    case "high":
      return "Fiabilité élevée";
    case "medium":
      return "Fiabilité moyenne";
    case "low":
      return "Fiabilité à confirmer";
    default:
      return "Fiabilité vérifiée";
  }
}

export function formatZone(zone?: string | null): string {
  switch ((zone ?? "").toLowerCase().trim()) {
    case "tchad":
      return "Tchad";
    case "africa":
      return "Afrique";
    case "europe":
      return "Europe";
    default:
      return zone?.trim() || "International";
  }
}

export function formatCity(city?: string | null): string {
  const raw = (city ?? "").trim();
  if (!raw) return "";
  if (raw.toLowerCase() === "ndjamena" || raw.toLowerCase() === "n'djamena") {
    return "N'Djamena";
  }
  return raw;
}
