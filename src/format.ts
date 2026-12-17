/**
 * Arabic-first formatting built on `Intl`.
 *
 * Two decisions shape this module:
 *
 * - **Digits.** Arabic UI keeps Latin digits by default (`ar-EG-u-nu-latn`). Tabular
 *   figures line up in dashboards, and Arabic-Indic digits inside a chart axis or a
 *   column of numbers read as broken. Switch with `numbering: "arab"` when a design
 *   calls for them.
 * - **Timezones.** Server timestamps are instants and are rendered in the formatter's
 *   timezone. Plain `YYYY-MM-DD` values are calendar days and are rendered in UTC, so
 *   they never slip a day (see `dates.ts`).
 */

import {
  assertTimeZone,
  isoDateInTz,
  isISODate,
  isWeekend,
  parseISODate,
  resolveTimeZone,
  startOfWeek,
  timeInTz,
  type Weekday,
} from "./dates.js";
import { addressGreeting, type Gender } from "./gender.js";
import { hijriDate, type HijriStyle } from "./hijri.js";
import { arabicPlural } from "./plural.js";
import { currencyToWords } from "./words.js";

export type NumberingSystem = "latn" | "arab";
export type DateStyleName = "short" | "medium" | "long";
export type WeekdayStyle = "long" | "short" | "narrow";

export interface FormatterOptions {
  /** BCP 47 locale. Defaults to `ar-EG`. */
  locale?: string;
  /** Digit set. Defaults to `latn`. */
  numbering?: NumberingSystem;
  /** IANA timezone for instants. Defaults to the runtime's timezone. */
  timeZone?: string;
  /** Currency used when `currency()` is called without one. Defaults to `EGP`. */
  currency?: string;
  /** First day of the week. Defaults to Saturday. */
  weekStartsOn?: Weekday;
  /** Weekend days. Defaults to Friday and Saturday. */
  weekend?: readonly Weekday[];
  /** Who the copy is talking to. Defaults to `neutral`. */
  gender?: Gender;
}

export interface DurationLabels {
  hour: string;
  minute: string;
}

export type ListType = "conjunction" | "disjunction";
export type ListStyle = "long" | "short" | "narrow";

export interface Formatter {
  readonly locale: string;
  readonly intlLocale: string;
  readonly timeZone: string;
  /** `1234.5` → `"1,234.5"`. Fixed digits when `fractionDigits` is passed. */
  number(value: number, fractionDigits?: number): string;
  /** `12500` → `"12.5 ألف"`. */
  compact(value: number, fractionDigits?: number): string;
  /** `0.425` → `"42.5%"`. The argument is a ratio: 1 is 100%. */
  percent(ratio: number, fractionDigits?: number): string;
  /** A signed percentage, using a real minus sign: `-0.12` → `"−12%"`. */
  delta(ratio: number, fractionDigits?: number): string;
  /** `1500` → `"1,500.00 ج.م.‏"`. */
  currency(amount: number, currency?: string, fractionDigits?: number): string;
  /** Binary units: `1536` → `"1.5 KB"`. */
  bytes(value: number, fractionDigits?: number): string;
  /**
   * A calendar day in UTC: `"2026-12-06"` → `"6 ديسمبر 2026"`.
   * Styles are explicit rather than `dateStyle`, because CLDR renders Arabic `medium`
   * as numeric `06/12/2026`, which is not what a reader of Arabic expects from a label.
   */
  date(iso: string, style?: DateStyleName): string;
  /** `"2026-12-06"` → `"6 ديسمبر"`. */
  dayMonth(iso: string): string;
  /** `"2026-12-06"` → `"ديسمبر 2026"`. */
  monthLabel(iso: string): string;
  /** `"2026-12-06"` → `"الأحد"`. */
  weekday(iso: string, style?: WeekdayStyle): string;
  /** An instant in the formatter's timezone: `"6 ديسمبر، 2:05 م"`. */
  dateTime(value: Date | string | number): string;
  /** `"2:05 م"`. */
  time(value: Date | string | number): string;
  /** `"منذ 3 أيام"`, `"أمس"`, `"بعد ساعتين"`. */
  relative(value: Date | string | number, now?: Date | string | number): string;
  /** `200` → `"3س 20د"`. */
  duration(minutes: number | null | undefined, labels?: DurationLabels): string;
  /** `200000` → `"00:03:20"`. */
  clock(ms: number): string;
  /** Time-of-day greeting: صباح الخير / نهارك سعيد / مساء الخير. */
  greeting(now?: Date): string;
  /**
   * A greeting addressed to a person, in the formatter's gender:
   * `address("مريم")` gives "أهلاً بكِ يا مريم" when `gender: "female"`.
   */
  address(name?: string | null): string;
  /** `3` → `"الثالث"`, `21` → `"الحادي والعشرون"`. Integers 1-999. */
  ordinal(value: number): string;
  /** `200` → `"3 ساعات و20 دقيقة"`, with the right Arabic plural for each part. */
  durationWords(minutes: number | null | undefined): string;
  /** `["أحمد", "مريم", "علي"]` → `"أحمد ومريم وعلي"`. */
  list(items: readonly string[], options?: { type?: ListType; style?: ListStyle }): string;
  /** `1500` → `"ألف وخمسمائة جنيه مصري"`: the tafqit line under a total. */
  currencyWords(amount: number, code?: string): string;
  /** The Hijri (Umm al-Qura) date of an instant: `"6 رجب 1448 هـ"`. */
  hijri(value: Date | string | number, style?: HijriStyle): string;
  /** Today's calendar day in the formatter's timezone. */
  today(now?: Date): string;
  /** First day of the week containing `iso`, using the configured week start. */
  startOfWeek(iso: string): string;
  /** Whether `iso` falls on a configured weekend day. */
  isWeekend(iso: string): boolean;
}

const EMPTY = "—";
const MINUS = "\u2212";
const BYTE_UNITS = ["B", "KB", "MB", "GB", "TB", "PB"] as const;
const DEFAULT_DURATION: DurationLabels = { hour: "س", minute: "د" };

const ORDINAL_UNITS = [
  "",
  "الأول",
  "الثاني",
  "الثالث",
  "الرابع",
  "الخامس",
  "السادس",
  "السابع",
  "الثامن",
  "التاسع",
  "العاشر",
] as const;
const ORDINAL_COMPOUND_UNITS = [
  "",
  "الحادي",
  "الثاني",
  "الثالث",
  "الرابع",
  "الخامس",
  "السادس",
  "السابع",
  "الثامن",
  "التاسع",
] as const;
const ORDINAL_TEENS = [
  "العاشر",
  "الحادي عشر",
  "الثاني عشر",
  "الثالث عشر",
  "الرابع عشر",
  "الخامس عشر",
  "السادس عشر",
  "السابع عشر",
  "الثامن عشر",
  "التاسع عشر",
] as const;
const ORDINAL_TENS = [
  "",
  "العاشر",
  "العشرون",
  "الثلاثون",
  "الأربعون",
  "الخمسون",
  "الستون",
  "السبعون",
  "الثمانون",
  "التسعون",
] as const;
const ORDINAL_HUNDREDS = [
  "",
  "المائة",
  "المائتان",
  "الثلاثمائة",
  "الأربعمائة",
  "الخمسمائة",
  "الستمائة",
  "السبعمائة",
  "الثمانمائة",
  "التسعمائة",
] as const;

/** 1-99 as an ordinal word. */
function ordinalBelowHundred(value: number): string {
  if (value < 10) return ORDINAL_UNITS[value] ?? "";
  if (value === 10) return ORDINAL_TEENS[0];
  if (value < 20) return ORDINAL_TEENS[value - 10] ?? "";
  const unit = value % 10;
  const ten = ORDINAL_TENS[Math.floor(value / 10)] ?? "";
  return unit === 0 ? ten : `${ORDINAL_COMPOUND_UNITS[unit]} و${ten}`;
}

const DATE_STYLES: Record<DateStyleName, Intl.DateTimeFormatOptions> = {
  short: { day: "numeric", month: "short", year: "numeric" },
  medium: { day: "numeric", month: "long", year: "numeric" },
  long: { weekday: "long", day: "numeric", month: "long", year: "numeric" },
};

function toInstant(value: Date | string | number): number {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return value;
  return new Date(value).getTime();
}

/** `ar-EG` + `latn` → `ar-EG-u-nu-latn`; leaves a locale that already sets `nu` alone. */
function withNumbering(locale: string, numbering: NumberingSystem): string {
  if (/-u-/.test(locale)) return locale;
  return `${locale}-u-nu-${numbering}`;
}

export function createFormatter(options: FormatterOptions = {}): Formatter {
  const locale = options.locale ?? "ar-EG";
  const numbering = options.numbering ?? "latn";
  const timeZone = assertTimeZone(options.timeZone ?? resolveTimeZone());
  const intlLocale = withNumbering(locale, numbering);
  const currency = options.currency ?? "EGP";
  const weekStartsOn = options.weekStartsOn ?? 6;
  const weekend = options.weekend ?? [5, 6];
  const gender = options.gender ?? "neutral";
  const listFormats = new Map<string, Intl.ListFormat>();

  const numberFormats = new Map<string, Intl.NumberFormat>();
  const dateFormats = new Map<string, Intl.DateTimeFormat>();
  let relativeFormat: Intl.RelativeTimeFormat | undefined;

  const numberFormat = (opts: Intl.NumberFormatOptions): Intl.NumberFormat => {
    const key = JSON.stringify(opts);
    let format = numberFormats.get(key);
    if (!format) {
      format = new Intl.NumberFormat(intlLocale, opts);
      numberFormats.set(key, format);
    }
    return format;
  };

  const dateFormat = (opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat => {
    const key = JSON.stringify(opts);
    let format = dateFormats.get(key);
    if (!format) {
      format = new Intl.DateTimeFormat(intlLocale, opts);
      dateFormats.set(key, format);
    }
    return format;
  };

  const relativeTimeFormat = (): Intl.RelativeTimeFormat => {
    relativeFormat ??= new Intl.RelativeTimeFormat(intlLocale, { numeric: "auto" });
    return relativeFormat;
  };

  const number = (value: number, fractionDigits?: number): string => {
    if (!Number.isFinite(value)) return EMPTY;
    const opts: Intl.NumberFormatOptions =
      fractionDigits === undefined
        ? { maximumFractionDigits: 3 }
        : { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits };
    return numberFormat(opts).format(value);
  };

  const percent = (ratio: number, fractionDigits = 1): string => {
    if (!Number.isFinite(ratio)) return EMPTY;
    // Maximum only: "12%" rather than "12.0%", but "42.5%" when the extra digit means something.
    return numberFormat({
      style: "percent",
      maximumFractionDigits: fractionDigits,
    }).format(ratio);
  };

  const plainDate = (iso: string, opts: Intl.DateTimeFormatOptions): string => {
    if (!isISODate(iso)) return EMPTY;
    return dateFormat({ timeZone: "UTC", ...opts }).format(parseISODate(iso));
  };

  return {
    locale,
    intlLocale,
    timeZone,

    number,

    compact(value, fractionDigits = 1) {
      if (!Number.isFinite(value)) return EMPTY;
      return numberFormat({
        notation: "compact",
        maximumFractionDigits: fractionDigits,
      }).format(value);
    },

    percent,

    delta(ratio, fractionDigits = 1) {
      if (!Number.isFinite(ratio)) return EMPTY;
      const body = percent(Math.abs(ratio), fractionDigits);
      if (ratio > 0) return `+${body}`;
      if (ratio < 0) return `${MINUS}${body}`;
      return body;
    },

    currency(amount, code = currency, fractionDigits = 2) {
      if (!Number.isFinite(amount)) return EMPTY;
      try {
        return numberFormat({
          style: "currency",
          currency: code,
          minimumFractionDigits: fractionDigits,
          maximumFractionDigits: fractionDigits,
        }).format(amount);
      } catch {
        return `${number(amount, fractionDigits)} ${code}`;
      }
    },

    bytes(value, fractionDigits = 1) {
      if (!Number.isFinite(value) || value <= 0) return `0 B`;
      const at = Math.max(
        0,
        Math.min(BYTE_UNITS.length - 1, Math.floor(Math.log(value) / Math.log(1024))),
      );
      const scaled = value / 1024 ** at;
      const text = numberFormat({ maximumFractionDigits: at === 0 ? 0 : fractionDigits }).format(scaled);
      return `${text} ${BYTE_UNITS[at]}`;
    },

    date(iso, style = "medium") {
      return plainDate(iso, DATE_STYLES[style]);
    },

    dayMonth(iso) {
      return plainDate(iso, { day: "numeric", month: "short" });
    },

    monthLabel(iso) {
      return plainDate(iso, { month: "long", year: "numeric" });
    },

    weekday(iso, style = "short") {
      return plainDate(iso, { weekday: style });
    },

    dateTime(value) {
      const instant = toInstant(value);
      if (!Number.isFinite(instant)) return EMPTY;
      return dateFormat({
        timeZone,
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(instant));
    },

    time(value) {
      const instant = toInstant(value);
      if (!Number.isFinite(instant)) return EMPTY;
      return dateFormat({ timeZone, hour: "2-digit", minute: "2-digit" }).format(new Date(instant));
    },

    relative(value, now = Date.now()) {
      const instant = toInstant(value);
      const reference = toInstant(now);
      if (!Number.isFinite(instant) || !Number.isFinite(reference)) return EMPTY;
      const diff = instant - reference;
      const units: readonly [Intl.RelativeTimeFormatUnit, number][] = [
        ["year", 31_536_000_000],
        ["month", 2_592_000_000],
        ["week", 604_800_000],
        ["day", 86_400_000],
        ["hour", 3_600_000],
        ["minute", 60_000],
        ["second", 1_000],
      ];
      const format = relativeTimeFormat();
      for (const [unit, ms] of units) {
        if (Math.abs(diff) >= ms || unit === "second") {
          return format.format(Math.round(diff / ms), unit);
        }
      }
      return format.format(0, "second");
    },

    duration(minutes, labels = DEFAULT_DURATION) {
      const total = Math.max(0, Math.round(minutes ?? 0));
      const hours = Math.floor(total / 60);
      const rest = total % 60;
      if (hours === 0) return `${rest}${labels.minute}`;
      if (rest === 0) return `${hours}${labels.hour}`;
      return `${hours}${labels.hour} ${rest}${labels.minute}`;
    },

    clock(ms) {
      const seconds = Math.max(0, Math.floor(ms / 1000));
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const rest = seconds % 60;
      return [hours, minutes, rest].map((part) => String(part).padStart(2, "0")).join(":");
    },

    greeting(now = new Date()) {
      const hour = Number(timeInTz(now, timeZone).slice(0, 2));
      if (hour < 12) return "صباح الخير";
      if (hour < 18) return "نهارك سعيد";
      return "مساء الخير";
    },

    address(name) {
      return addressGreeting(name, gender);
    },

    ordinal(value) {
      if (!Number.isFinite(value)) return EMPTY;
      const n = Math.round(value);
      if (n === 0) return number(0);
      if (n < 0) return `سالب ${number(n)}`;
      if (n > 999) return n === 1000 ? "الألف" : number(n);

      const hundreds = Math.floor(n / 100);
      const rest = n % 100;
      if (hundreds === 0) return ordinalBelowHundred(rest);
      const head = ORDINAL_HUNDREDS[hundreds] ?? "";
      if (rest === 0) return head;
      const tail = rest < 10 ? ORDINAL_COMPOUND_UNITS[rest] : ordinalBelowHundred(rest);
      return `${head} و${tail}`;
    },

    durationWords(minutes) {
      const total = Math.max(0, Math.round(minutes ?? 0));
      const hours = Math.floor(total / 60);
      const rest = total % 60;
      const part = (count: number, forms: { one: string; two: string; few: string; many: string; other: string }): string => {
        if (count === 0) return "";
        if (count === 1) return forms.one;
        if (count === 2) return forms.two;
        const noun = arabicPlural(count, forms);
        return `${number(count)} ${noun}`;
      };
      const hourText = part(hours, {
        one: "ساعة واحدة",
        two: "ساعتان",
        few: "ساعات",
        many: "ساعة",
        other: "ساعة",
      });
      const minuteText = part(rest, {
        one: "دقيقة واحدة",
        two: "دقيقتان",
        few: "دقائق",
        many: "دقيقة",
        other: "دقيقة",
      });
      if (!hourText && !minuteText) return part(0, { one: "", two: "", few: "", many: "", other: "" }) || `${number(0)} دقيقة`;
      return [hourText, minuteText].filter(Boolean).join(" و");
    },

    list(items, listOptions = {}) {
      const { type = "conjunction", style = "long" } = listOptions;
      const key = `${type}:${style}`;
      let format = listFormats.get(key);
      if (!format) {
        format = new Intl.ListFormat(intlLocale, { type, style });
        listFormats.set(key, format);
      }
      return format.format([...items]);
    },

    currencyWords(amount, code = currency) {
      return currencyToWords(amount, code) ?? `${number(amount, 2)} ${code}`;
    },

    hijri(value, style = "long") {
      return hijriDate(value, { timeZone, style, numbering });
    },

    today(now = new Date()) {
      return isoDateInTz(now, timeZone);
    },

    startOfWeek(iso) {
      return startOfWeek(iso, weekStartsOn);
    },

    isWeekend(iso) {
      return isWeekend(iso, weekend);
    },
  };
}
