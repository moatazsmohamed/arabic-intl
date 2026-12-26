export interface RtlIssue { rule: string; line: number; snippet: string; fix: string; severity: "error" | "warn"; autofixable: boolean }
export interface RtlRule { id: string; severity: "error" | "warn"; re: RegExp; fix: string; autofix?: (s: string) => string }
export const RULES: RtlRule[];
export function lintCode(code: string, options?: { rules?: string[] }): RtlIssue[];
export function scoreIssues(issues: RtlIssue[]): number;
export function fixCode(code: string): { code: string; applied: string[] };
export const SAMPLE_BAD: string;
