/**
 * Phone numbers, written the way the country writes them.
 *
 * An Egyptian mobile is stored as 01012345678, shown as 0101 234 5678, and dialled
 * internationally as +20 101 234 5678. A form that shows the wrong one of those
 * looks broken to the person typing it, and a stored number that keeps its trunk
 * zero cannot be dialled from outside the country. These helpers keep one canonical
 * value (E.164) and render it per country.
 */

export interface PhonePlan {
  /** Country calling code, without the plus. */
  code: string;
  /** Trunk prefix used for national dialling: 0 in Egypt, nothing in Kuwait. */
  trunk: string;
  /** Digit groups for the national form, left to right, after the trunk. */
  nationalGroups: readonly number[];
  /** Digit groups for the international form, left to right, after the code. */
  internationalGroups: readonly number[];
  /** The national mobile pattern, without the trunk prefix. */
  mobile: RegExp;
  example: string;
}

/** The plans for the Arab countries an Arabic app meets most often. */
export const PHONE_PLANS: Record<string, PhonePlan> = {
  EG: { code: "20", trunk: "0", nationalGroups: [4, 3, 4], internationalGroups: [3, 3, 4], mobile: /^1[0125]\d{8}$/, example: "01012345678" },
  SA: { code: "966", trunk: "0", nationalGroups: [4, 3, 3], internationalGroups: [2, 3, 4], mobile: /^5\d{8}$/, example: "0512345678" },
  AE: { code: "971", trunk: "0", nationalGroups: [3, 3, 4], internationalGroups: [2, 3, 4], mobile: /^5\d{8}$/, example: "0501234567" },
  KW: { code: "965", trunk: "", nationalGroups: [4, 4], internationalGroups: [4, 4], mobile: /^[569]\d{7}$/, example: "50123456" },
  QA: { code: "974", trunk: "", nationalGroups: [4, 4], internationalGroups: [4, 4], mobile: /^[3567]\d{7}$/, example: "33123456" },
  BH: { code: "973", trunk: "", nationalGroups: [4, 4], internationalGroups: [4, 4], mobile: /^3\d{7}$/, example: "36123456" },
  OM: { code: "968", trunk: "", nationalGroups: [4, 4], internationalGroups: [4, 4], mobile: /^[79]\d{7}$/, example: "92123456" },
  JO: { code: "962", trunk: "0", nationalGroups: [3, 3, 4], internationalGroups: [2, 3, 4], mobile: /^7[789]\d{7}$/, example: "0791234567" },
  IQ: { code: "964", trunk: "0", nationalGroups: [4, 3, 4], internationalGroups: [3, 3, 4], mobile: /^7[5-9]\d{8}$/, example: "07701234567" },
  MA: { code: "212", trunk: "0", nationalGroups: [4, 2, 2, 2], internationalGroups: [3, 2, 2, 2], mobile: /^6\d{8}$/, example: "0612345678" },
  TN: { code: "216", trunk: "", nationalGroups: [2, 3, 3], internationalGroups: [2, 3, 3], mobile: /^[2459]\d{7}$/, example: "20123456" },
  DZ: { code: "213", trunk: "0", nationalGroups: [3, 2, 2, 2], internationalGroups: [3, 2, 2, 2], mobile: /^[567]\d{8}$/, example: "0551234567" },
  LY: { code: "218", trunk: "0", nationalGroups: [3, 3, 4], internationalGroups: [2, 3, 4], mobile: /^9[1-6]\d{7}$/, example: "0912345678" },
  SD: { code: "249", trunk: "0", nationalGroups: [3, 3, 4], internationalGroups: [2, 3, 4], mobile: /^9\d{8}$/, example: "0912345678" },
};

export type PhoneStyle = "national" | "international" | "compact";

export interface PhoneOptions {
  /** Country whose plan applies. Defaults to `EG`. */
  country?: string;
  /** `national` (0101 234 5678), `international` (+20 101 234 5678) or `compact`. */
  style?: PhoneStyle;
}

function plan(country: string | undefined): PhonePlan {
  const chosen = PHONE_PLANS[(country ?? "EG").toUpperCase()];
  return chosen ?? (PHONE_PLANS.EG as PhonePlan);
}

function group(digits: string, sizes: readonly number[]): string {
  const parts: string[] = [];
  let at = 0;
  for (const size of sizes) {
    if (at >= digits.length) break;
    parts.push(digits.slice(at, at + size));
    at += size;
  }
  if (at < digits.length) parts.push(digits.slice(at));
  return parts.join(" ");
}

/**
 * One canonical value, E.164: `"0101 234 5678"`, `"00201012345678"` and
 * `"+20 101 234 5678"` all become `"+201012345678"`.
 */
export function normalizePhone(value: string, country?: string): string {
  const chosen = plan(country);
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";

  if (value.trim().startsWith("+")) return `+${digits}`;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  if (digits.startsWith(chosen.code) && digits.length > chosen.nationalGroups.reduce((a, b) => a + b, 0)) {
    return `+${digits}`;
  }
  const national = chosen.trunk && digits.startsWith(chosen.trunk) ? digits.slice(chosen.trunk.length) : digits;
  return `+${chosen.code}${national}`;
}

/**
 * The number written the way a person in that country writes it:
 *
 * ```ts
 * formatPhone("01012345678");                              // "0101 234 5678"
 * formatPhone("01012345678", { style: "international" });  // "+20 101 234 5678"
 * formatPhone("+966512345678", { country: "SA" });         // "0512 345 678"
 * ```
 */
export function formatPhone(value: string, options: PhoneOptions = {}): string {
  const chosen = plan(options.country);
  const { style = "national" } = options;
  const e164 = normalizePhone(value, options.country);
  if (!e164) return "";

  const digits = e164.slice(1);
  const hasCode = digits.startsWith(chosen.code);
  const national = hasCode ? digits.slice(chosen.code.length) : digits;

  if (style === "compact") return hasCode ? `+${digits}` : `+${chosen.code}${national}`;
  if (style === "international") {
    return hasCode ? `+${chosen.code} ${group(national, chosen.internationalGroups)}` : `+${digits}`;
  }
  // The trunk prefix is part of the national grouping: 0 + 1012345678 is 0101 234 5678.
  return group(`${chosen.trunk}${national}`, chosen.nationalGroups);
}

/** Whether the number is a mobile on that country's plan: `isMobile("01012345678")` is true. */
export function isMobile(value: string, country?: string): boolean {
  const chosen = plan(country);
  const digits = normalizePhone(value, country).slice(1);
  const national = digits.startsWith(chosen.code) ? digits.slice(chosen.code.length) : digits;
  return chosen.mobile.test(national);
}
