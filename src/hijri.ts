/**
 * Hijri dates.
 *
 * Every Arabic app ends up showing a Hijri date next to the Gregorian one, and the
 * only calendar Egypt, Saudi Arabia and the Gulf agree on for civil use is Umm
 * al-Qura. `Intl` can render it, but it hands back a formatted string; apps need
 * the parts to compare, label or store.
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

function toDate(value: Date | string | number): Date | undefined {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function partsFormatter(timeZone: string | undefined, numbering: HijriNumbering): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(`ar-u-ca-${CALENDAR}-nu-${numbering}`, {
    timeZone,
    day: "numeric",
    month: "numeric",
    year: "numeric",
  });
}

/**
 * The Hijri year, month and day of an instant, in Umm al-Qura, with the Arabic
 * month name: `hijriParts("2026-12-17")` gives 6 Rajab 1448.
 */
export function hijriParts(
  value: Date | string | number,
  options: { timeZone?: string; numbering?: HijriNumbering } = {},
): HijriParts | undefined {
  const date = toDate(value);
  if (!date) return undefined;
  const { timeZone, numbering = "latn" } = options;

  const parts = partsFormatter(timeZone, numbering).formatToParts(date);
  const read = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? "";

  const monthName = new Intl.DateTimeFormat(`ar-u-ca-${CALENDAR}`, {
    timeZone,
    month: "long",
  }).format(date);

  return {
    year: Number(read("year").replace(/[^\d٠-٩]/g, "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))),
    month: Number(read("month").replace(/[^\d٠-٩]/g, "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))),
    day: Number(read("day").replace(/[^\d٠-٩]/g, "").replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))),
    monthName,
  };
}

/**
 * A Hijri date as text: `"6 رجب 1448 هـ"`, or `"6/7/1448"` in the short style.
 */
export function hijriDate(
  value: Date | string | number,
  options: { timeZone?: string; style?: HijriStyle; numbering?: HijriNumbering } = {},
): string {
  const { style = "long", numbering = "latn", timeZone } = options;
  const parts = hijriParts(value, { timeZone, numbering });
  if (!parts) return "-";

  const format = new Intl.NumberFormat(`ar-u-nu-${numbering}`, { useGrouping: false });
  const day = format.format(parts.day);
  const year = format.format(parts.year);
  if (style === "short") return `${day}/${format.format(parts.month)}/${year}`;
  return `${day} ${parts.monthName} ${year} هـ`;
}
