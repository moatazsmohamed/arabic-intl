/**
 * Strict decimal and percentage input for Arabic-first forms.
 * This parser accepts Latin, Arabic-Indic and Eastern Arabic-Indic digits.
 * It deliberately rejects currency labels, exponent notation and ambiguous
 * separator conventions instead of silently truncating user input.
 */
export type InputError = "empty" | "too-long" | "invalid" | "mixed-separators" | "invalid-grouping" | "out-of-range" | "missing-percent";
export type InputFailure = { readonly ok: false; readonly error: InputError };
export type DecimalResult = { readonly ok: true; readonly normalized: string } | InputFailure;
export type NumberResult = { readonly ok: true; readonly value: number; readonly normalized: string } | InputFailure;

const MAX_INPUT_LENGTH = 1024;
const edgeMarks = /^[\s\u061c\u200e\u200f]+|[\s\u061c\u200e\u200f]+$/gu;
const fail = (error: InputError): InputFailure => ({ ok: false, error });
const trimEdges = (input: string) => input.replace(edgeMarks, "");
const digit = (character: string) => String(character.charCodeAt(0) - (character.charCodeAt(0) >= 0x06f0 ? 0x06f0 : 0x0660));

/** Preserve the exact base-10 digits for validation/storage; never coerces to Number. */
export function parseLocalizedDecimal(input: string): DecimalResult {
  if (input.length > MAX_INPUT_LENGTH) return fail("too-long");
  let value = trimEdges(input).replace(/[\u0660-\u0669\u06f0-\u06f9]/gu, digit).replace(/^−/, "-");
  if (value.length === 0) return fail("empty");
  if (!/^[+-]?[0-9.,\u066b\u066c]+$/u.test(value)) return fail("invalid");
  const negative = value.startsWith("-");
  value = value.replace(/^[+-]/, "");
  const latinSeparators = /[.,]/u.test(value);
  const arabicSeparators = /[\u066b\u066c]/u.test(value);
  if (latinSeparators && arabicSeparators) return fail("mixed-separators");
  const decimal = arabicSeparators ? "\u066b" : ".";
  const group = arabicSeparators ? "\u066c" : ",";
  const parts = value.split(decimal);
  if (parts.length > 2) return fail("invalid");
  const integer = parts[0] ?? "";
  const fraction = parts[1];
  if (fraction !== undefined && !/^[0-9]+$/u.test(fraction)) return fail("invalid");
  if (integer.length === 0 && fraction === undefined) return fail("invalid");
  const groups = integer.split(group);
  if (groups.length > 1) {
    if (!/^[0-9]{1,3}$/u.test(groups[0] ?? "") || groups.slice(1).some(part => !/^[0-9]{3}$/u.test(part))) {
      return fail("invalid-grouping");
    }
  } else if (!/^[0-9]*$/u.test(integer)) {
    return fail("invalid");
  }
  const whole = groups.join("").replace(/^0+(?=[0-9])/, "") || "0";
  return { ok: true, normalized: (negative ? "-" : "") + whole + (fraction === undefined ? "" : "." + fraction) };
}

/** Convert validated input into a finite JS Number, rejecting values outside the safe integer magnitude. */
export function parseLocalizedNumber(input: string): NumberResult {
  const result = parseLocalizedDecimal(input);
  if (!result.ok) return result;
  const value = Number(result.normalized);
  if (!Number.isFinite(value) || Math.abs(value) > Number.MAX_SAFE_INTEGER ||
      (value === 0 && /[1-9]/u.test(result.normalized))) return fail("out-of-range");
  return { ok: true, value, normalized: result.normalized };
}

/** Parse a required trailing % or ٪ and return a ratio, matching createFormatter().percent. */
export function parseLocalizedPercent(input: string): NumberResult {
  if (input.length > MAX_INPUT_LENGTH) return fail("too-long");
  const text = trimEdges(input);
  if (text.length === 0) return fail("empty");
  if (!/[%\u066a]$/u.test(text)) return fail("missing-percent");
  const parsed = parseLocalizedNumber(text.slice(0, -1));
  if (!parsed.ok) return parsed;
  const value = parsed.value / 100;
  if (value === 0 && parsed.value !== 0) return fail("out-of-range");
  return { ok: true, value, normalized: parsed.normalized };
}
