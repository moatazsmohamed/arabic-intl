/**
 * Calendar-day math that never shifts.
 *
 * A value like "2026-12-06" is a calendar day, not an instant. `new Date("2026-12-06")`
 * gives UTC midnight, which renders as the previous day for anyone west of Greenwich and
 * as the wrong day once a formatter applies a local timezone. Everything in this module
 * works on UTC midnight and formats with `timeZone: "UTC"`, so a plain date stays the
 * same date everywhere.
 *
 * Instants (timestamps) are different: they are rendered in the formatter's timezone, and
 * `zonedToUtc` turns a wall-clock time in that timezone back into an instant.
 */

export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_TIME = /^\d{2}:\d{2}$/;
const MS_PER_DAY = 86_400_000;

/** The runtime's IANA timezone, with a UTC fallback for environments that hide it. */
export function resolveTimeZone(): string {
  try {
    return new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

/** Throws a `RangeError` when `timeZone` is not an IANA name this runtime understands. */
export function assertTimeZone(timeZone: string): string {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(0);
    return timeZone;
  } catch {
    throw new RangeError(`Unknown time zone: ${timeZone}`);
  }
}

/** UTC midnight of an ISO calendar day. */
export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  return new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1));
}

/** The ISO calendar day of a UTC-midnight date. */
export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** True for a real `YYYY-MM-DD` day. Rejects "2026-02-30" and loose input. */
export function isISODate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  return toISODate(parseISODate(value)) === value;
}

/** Today's calendar day in `timeZone`. */
export function todayISO(timeZone: string = resolveTimeZone(), now: Date = new Date()): string {
  return isoDateInTz(now, timeZone);
}

/** The calendar day an instant falls on in `timeZone`. */
export function isoDateInTz(date: Date, timeZone: string = resolveTimeZone()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Wall-clock "HH:MM" of an instant in `timeZone`. */
export function timeInTz(date: Date, timeZone: string = resolveTimeZone()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    hour: "2-digit",
    minute: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("hour").padStart(2, "0")}:${get("minute")}`;
}

/** Milliseconds between UTC and `timeZone` at a given instant (positive east of Greenwich). */
function offsetMs(instant: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(instant));
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour") % 24,
    get("minute"),
    get("second"),
  );
  return asUtc - Math.floor(instant / 1000) * 1000;
}

/**
 * The instant at which the clock in `timeZone` reads `time` on `isoDate`.
 *
 * Two passes: the first offset is computed at the naive guess, the second at the
 * corrected instant, which is what makes this correct across DST boundaries.
 */
export function zonedToUtc(
  isoDate: string,
  time = "00:00",
  timeZone: string = resolveTimeZone(),
): Date {
  if (!ISO_DATE.test(isoDate)) {
    throw new RangeError(`Expected a YYYY-MM-DD date, received "${isoDate}"`);
  }
  if (!ISO_TIME.test(time)) {
    throw new RangeError(`Expected an HH:MM time, received "${time}"`);
  }
  const [year, month, day] = isoDate.split("-").map(Number);
  const [hours, minutes] = time.split(":").map(Number);
  const guess = Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1, hours ?? 0, minutes ?? 0);
  const first = guess - offsetMs(guess, timeZone);
  const second = guess - offsetMs(first, timeZone);
  return new Date(second);
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return toISODate(date);
}

/** Adds months, clamping to the last day of the target month (31 Jan + 1 month = 28/29 Feb). */
export function addMonths(iso: string, months: number): string {
  const date = parseISODate(iso);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return toISODate(date);
}

/** Whole days from `a` to `b`; negative when `b` is earlier. */
export function daysBetween(a: string, b: string): number {
  return Math.round((parseISODate(b).getTime() - parseISODate(a).getTime()) / MS_PER_DAY);
}

/** 0 = Sunday … 6 = Saturday. */
export function weekdayOf(iso: string): Weekday {
  return parseISODate(iso).getUTCDay() as Weekday;
}

/** First day of the week containing `iso`. Saturday is the default start (regional work week). */
export function startOfWeek(iso: string, weekStartsOn: Weekday = 6): string {
  const diff = (weekdayOf(iso) - weekStartsOn + 7) % 7;
  return addDays(iso, -diff);
}

export function startOfMonth(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

export function endOfMonth(iso: string): string {
  return addDays(addMonths(startOfMonth(iso), 1), -1);
}

/** Friday and Saturday by default, the weekend across most of the Arab world. */
export function isWeekend(iso: string, weekend: readonly Weekday[] = [5, 6]): boolean {
  return weekend.includes(weekdayOf(iso));
}
