"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/fields";
import { Panel } from "@/components/ui/misc";
import { postJson } from "@/lib/fetcher";
import { CUISINES, DIETS, MEALS, type Meal } from "@/lib/schemas";
import type { ProfileRow } from "@/lib/types";
import { cn, titleCase } from "@/lib/utils";

export function PlanForm({ profile }: { profile: ProfileRow }) {
  const router = useRouter();
  const [days, setDays] = useState(5);
  const [meals, setMeals] = useState<Meal[]>(["lunch", "dinner"]);
  const [diet, setDiet] = useState(profile.diet);
  const [cuisine, setCuisine] = useState(profile.cuisines[0] ?? "Any");
  const [servings, setServings] = useState(profile.servings);
  const [goal, setGoal] = useState("");
  const [usePantry, setUsePantry] = useState(true);
  const [busy, setBusy] = useState(false);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const { id } = await postJson<{ id: string }>("/api/plan", {
        days,
        meals,
        goal: goal.trim() || undefined,
        use_pantry: usePantry,
        prefs: { diet, cuisine, servings, spice_level: profile.spice_level, avoid: profile.avoid },
      });
      router.push(`/planner/${id}`);
    } catch (err) {
      toast.error((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={create}>
      <Panel className="p-6 flex flex-col gap-6">
        <Field label={`Days: ${days}`} htmlFor="days">
          <input id="days" type="range" min={1} max={7} value={days} onChange={(e) => setDays(Number(e.target.value))} className="accent-[var(--color-accent)]" />
        </Field>

        <Field label="Meals each day">
          <div className="flex flex-wrap gap-1.5">
            {MEALS.map((m) => {
              const on = meals.includes(m);
              return (
                <button
                  type="button"
                  key={m}
                  aria-pressed={on}
                  onClick={() => setMeals((cur) => (on ? cur.filter((x) => x !== m) : [...cur, m]))}
                  className={cn("rounded-full border px-4 py-1.5 text-sm", on ? "bg-accent border-accent text-white" : "border-line-strong hover:border-accent")}
                >
                  {titleCase(m)}
                </button>
              );
            })}
          </div>
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Diet" htmlFor="plan-diet">
            <Select id="plan-diet" value={diet} onChange={(e) => setDiet(e.target.value)}>
              {DIETS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Cuisine" htmlFor="plan-cuisine">
            <Select id="plan-cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
              {CUISINES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <Field label="Servings" htmlFor="plan-servings">
            <Select id="plan-servings" value={servings} onChange={(e) => setServings(Number(e.target.value))}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <Field label="Anything else?" htmlFor="goal" hint="Optional. For example: high protein for the gym, lunchbox-friendly, use up the spinach.">
          <Input id="goal" value={goal} onChange={(e) => setGoal(e.target.value)} maxLength={200} />
        </Field>

        <label className="flex items-center gap-3 text-sm cursor-pointer">
          <input type="checkbox" checked={usePantry} onChange={(e) => setUsePantry(e.target.checked)} className="size-4 accent-[var(--color-accent)]" />
          Leave pantry items off the grocery list
        </label>

        <Button type="submit" size="lg" disabled={busy || !meals.length}>
          {busy ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <CalendarDays className="size-5" aria-hidden />}
          {busy ? "Planning your meals…" : "Create meal plan"}
        </Button>
        {busy && <p className="text-sm text-muted -mt-3">This takes about 15 to 30 seconds.</p>}
      </Panel>
    </form>
  );
}
