import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(value: string | Date) {
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function minutesLabel(min: number | null | undefined) {
  if (!min) return "—";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

/** Scales a quantity and prints it like a cook would: 1½, ⅓, 2¼. */
export function formatQuantity(q: number, factor = 1) {
  if (!q) return "";
  const v = q * factor;
  const whole = Math.floor(v + 1e-9);
  const frac = v - whole;
  const fracs: [number, string][] = [
    [0, ""],
    [0.125, "⅛"],
    [0.25, "¼"],
    [1 / 3, "⅓"],
    [0.5, "½"],
    [2 / 3, "⅔"],
    [0.75, "¾"],
    [1, ""],
  ];
  if (v >= 10) return String(Math.round(v));
  const [best] = fracs.map(([f, s]) => [Math.abs(frac - f), f, s] as const).sort((a, b) => a[0] - b[0]);
  if (best[0] > 0.06) return String(Math.round(v * 10) / 10);
  const w = best[1] === 1 ? whole + 1 : whole;
  return `${w || ""}${best[2]}` || "0";
}

export function titleCase(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ");
}
