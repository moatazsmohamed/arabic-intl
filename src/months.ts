/**
 * Month names in Arabic, for both calendars.
 *
 * `Intl` can give you a month name from a date, but a select box, a report header or a
 * filter needs the twelve names on their own, before any date exists. And the Hijri
 * names are not in every ICU build's short form, so they are written out here.
 */

export type CalendarName = "gregorian" | "hijri";

/** Gregorian months as Egyptians and most Arabic apps write them. */
export const GREGORIAN_MONTHS = [
  "يناير",
  "فبراير",
  "مارس",
  "أبريل",
  "مايو",
  "يونيو",
  "يوليو",
  "أغسطس",
  "سبتمبر",
  "أكتوبر",
  "نوفمبر",
  "ديسمبر",
] as const;

/** The twelve Hijri months, Umm al-Qura. */
export const HIJRI_MONTHS = [
  "محرم",
  "صفر",
  "ربيع الأول",
  "ربيع الآخر",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذو القعدة",
  "ذو الحجة",
] as const;

function pick(month: number, calendar: CalendarName): string | undefined {
  if (!Number.isInteger(month) || month < 1 || month > 12) return undefined;
  return calendar === "hijri" ? HIJRI_MONTHS[month - 1] : GREGORIAN_MONTHS[month - 1];
}

/**
 * The name of month 1-12: `monthName(12)` gives "ديسمبر" and
 * `monthName(9, { calendar: "hijri" })` gives "رمضان". Out of range gives `undefined`.
 */
export function monthName(month: number, options: { calendar?: CalendarName } = {}): string | undefined {
  return pick(month, options.calendar ?? "gregorian");
}

/** All twelve names, for a select box: `monthNames({ calendar: "hijri" })`. */
export function monthNames(options: { calendar?: CalendarName } = {}): string[] {
  const calendar = options.calendar ?? "gregorian";
  return [...(calendar === "hijri" ? HIJRI_MONTHS : GREGORIAN_MONTHS)];
}
