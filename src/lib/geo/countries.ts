import countries from "i18n-iso-countries";
import en from "i18n-iso-countries/langs/en.json";

countries.registerLocale(en);

// Names Google uses in addresses and "Entering X" instructions that
// i18n-iso-countries does not know.
const ALIASES: Record<string, string> = {
  usa: "US",
  "united states": "US",
  uk: "GB",
  "united kingdom": "GB",
  türkiye: "TR",
  turkiye: "TR",
  kosovo: "XK",
  "czech republic": "CZ",
  "north macedonia": "MK",
  "the netherlands": "NL",
  "republic of moldova": "MD",
  "bosnia & herzegovina": "BA",
  "côte d'ivoire": "CI",
  "democratic republic of the congo": "CD",
  palestine: "PS",
  moldova: "MD",
  syria: "SY",
  laos: "LA",
};

// Short display names where the library's alias is awkward.
const DISPLAY: Record<string, string> = {
  GB: "United Kingdom",
  US: "United States",
  KR: "South Korea",
  KP: "North Korea",
  LA: "Laos",
  SY: "Syria",
  MD: "Moldova",
  TW: "Taiwan",
  XK: "Kosovo",
};

/** Country name (English) → ISO 3166-1 alpha-2, or "" when unknown. */
export function countryCode(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  const alias = ALIASES[trimmed.toLowerCase()];
  if (alias) return alias;
  return countries.getAlpha2Code(trimmed, "en") ?? "";
}

/** ISO alpha-2 → English name. */
export function countryName(code: string | null | undefined): string {
  if (!code) return "";
  const upper = code.toUpperCase();
  return DISPLAY[upper] ?? countries.getName(upper, "en", { select: "alias" }) ?? upper;
}

/** ISO numeric (world-atlas ids) → alpha-2. */
export function alpha2FromNumeric(numeric: string | number): string {
  return countries.numericToAlpha2(String(numeric).padStart(3, "0")) ?? "";
}
