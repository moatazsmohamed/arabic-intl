/**
 * Hijri dates.
 *
 * Every Arabic app ends up showing a Hijri date next to the Gregorian one, and the
 * only calendar Egypt, Saudi Arabia and the Gulf agree on for civil use is Umm
 * al-Qura. `Intl` can render it, but it hands back a formatted string; apps need
 * the parts to compare, label or store.
 *
 * Constructing an `Intl.DateTimeFormat` is the expensive part (about 100µs), so the
 * formatters are cached per timezone and digit set: a list of dates renders at the
 * cost of formatting, not of building a formatter for every row.
 */

export interface HijriParts {
  year: number;
  month: number;
  day: number;
  /** Arabic month name: رمضان, شوال, … */
  monthName: string;
}

export type HijriNumbering = "latn" | "arab";
export type HijriStyle = "short" | "long";

const CALENDAR = "islamic-umalqura";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";

const partsFormats = new Map<string, Intl.DateTimeFormat>();
const monthFormats = new Map<string, Intl.DateTimeFormat>();
const numberFormats = new Map<string, Intl.NumberFormat>();

function toDate(value: Date | string | number): Date | undefined {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function partsFormatter(timeZone: string | undefined, numbering: HijriNumbering): Intl.DateTimeFormat {
  const key = `${timeZone ?? ""}|${numbering}`;
  let format = partsFormats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(`ar-u-ca-${CALENDAR}-nu-${numbering}`, {
      timeZone,
      day: "numeric",
      month: "numeric",
      year: "numeric",
    });
    partsFormats.set(key, format);
  }
  return format;
}

function monthFormatter(timeZone: string | undefined): Intl.DateTimeFormat {
  const key = timeZone ?? "";
  let format = monthFormats.get(key);
  if (!format) {
    format = new Intl.DateTimeFormat(`ar-u-ca-${CALENDAR}`, { timeZone, month: "long" });
    monthFormats.set(key, format);
  }
  return format;
}

function numberFormatter(numbering: HijriNumbering): Intl.NumberFormat {
  let format = numberFormats.get(numbering);
  if (!format) {
    format = new Intl.NumberFormat(`ar-u-nu-${numbering}`, { useGrouping: false });
    numberFormats.set(numbering, format);
  }
  return format;
}

/** `"١٤٤٨"` or `"1448"` → 1448, without a regex pass per call. */
function toNumber(value: string): number {
  let digits = "";
  for (const char of value) {
    const latin = char >= "0" && char <= "9" ? char : undefined;
    if (latin !== undefined) {
      digits += latin;
      continue;
    }
    const arabic = ARABIC_DIGITS.indexOf(char);
    if (arabic >= 0) digits += String(arabic);
  }
  return Number(digits);
}

/**
 * The Hijri year, month and day of an instant, in Umm al-Qura, with the Arabic
 * month name: `hijriParts("2026-12-17")` gives 8 Rajab 1448.
 */
export function hijriParts(
  value: Date | string | number,
  options: { timeZone?: string; numbering?: HijriNumbering } = {},
): HijriParts | undefined {
  const date = toDate(value);
  if (!date) return undefined;
  const { timeZone, numbering = "latn" } = options;

  const parts = partsFormatter(timeZone, numbering).formatToParts(date);
  let year = 0;
  let month = 0;
  let day = 0;
  for (const part of parts) {
    if (part.type === "year") year = toNumber(part.value);
    else if (part.type === "month") month = toNumber(part.value);
    else if (part.type === "day") day = toNumber(part.value);
  }

  return { year, month, day, monthName: monthFormatter(timeZone).format(date) };
}

/**
 * A Hijri date as text: `"8 رجب 1448 هـ"`, or `"8/7/1448"` in the short style.
 */
export function hijriDate(
  value: Date | string | number,
  options: { timeZone?: string; style?: HijriStyle; numbering?: HijriNumbering } = {},
): string {
  const { style = "long", numbering = "latn", timeZone } = options;
  const parts = hijriParts(value, { timeZone, numbering });
  if (!parts) return "-";

  const format = numberFormatter(numbering);
  const day = format.format(parts.day);
  const year = format.format(parts.year);
  if (style === "short") return `${day}/${format.format(parts.month)}/${year}`;
  return `${day} ${parts.monthName} ${year} هـ`;
}
