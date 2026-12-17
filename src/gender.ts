/**
 * Gender in Arabic address.
 *
 * Arabic agrees with the person being spoken to: "أهلاً بك" to a man, "أهلاً بكِ"
 * to a woman, and a neutral form that avoids the choice. A UI that only has one of
 * them reads as careless to half its users, so the choice is a formatter option and
 * the helpers here pick the right wording.
 */

export type Gender = "male" | "female" | "neutral";

export interface GenderedForms<T> {
  male: T;
  female: T;
  /** Used when the gender is unknown or the copy must stay neutral. */
  neutral?: T;
}

/** Picks the form that matches the gender, falling back to the neutral one. */
export function gendered<T>(gender: Gender | undefined, forms: GenderedForms<T>): T {
  if (gender === "male") return forms.male;
  if (gender === "female") return forms.female;
  return forms.neutral ?? forms.male;
}

/** "بك" / "بكِ" / "بك": the suffix after a preposition in an address. */
export function addressSuffix(gender: Gender | undefined): string {
  return gendered(gender, { male: "بك", female: "بكِ", neutral: "بك" });
}

/** "أنت" / "أنتِ" / "أنت". */
export function youPronoun(gender: Gender | undefined): string {
  return gendered(gender, { male: "أنت", female: "أنتِ", neutral: "أنت" });
}

/**
 * A greeting addressed to a person: `addressGreeting("مريم", "female")` gives
 * "أهلاً بكِ يا مريم".
 */
export function addressGreeting(name?: string | null, gender?: Gender): string {
  const base = `أهلاً ${addressSuffix(gender)}`;
  const trimmed = (name ?? "").trim();
  return trimmed ? `${base} يا ${trimmed}` : base;
}
