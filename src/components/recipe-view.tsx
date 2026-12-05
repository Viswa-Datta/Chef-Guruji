"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Check, ChefHat, Clock, Flame, Minus, Plus, Star, Timer, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { CookMode } from "@/components/cook-mode";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/fields";
import { Panel, Tag } from "@/components/ui/misc";
import { formatClock, useTimers } from "@/hooks/use-timers";
import type { Recipe } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/client";
import { cn, formatQuantity, minutesLabel, titleCase } from "@/lib/utils";

export function RecipeView({
  recipe,
  saved,
}: {
  recipe: Recipe;
  /** Present when this recipe is in the user's library. */
  saved?: { id: string; rating: number | null; notes: string | null; cooked_count: number };
}) {
  const router = useRouter();
  const [servings, setServings] = useState(recipe.servings);
  const [checked, setChecked] = useState<Set<number>>(new Set());
  const [doneSteps, setDoneSteps] = useState<Set<number>>(new Set());
  const [savedId, setSavedId] = useState(saved?.id ?? null);
  const [rating, setRating] = useState(saved?.rating ?? null);
  const [notes, setNotes] = useState(saved?.notes ?? "");
  const [busy, setBusy] = useState(false);
  const [cookMode, setCookMode] = useState(false);
  const timers = useTimers();

  const factor = servings / recipe.servings;
  const total = recipe.prep_minutes + recipe.cook_minutes;
  const missing = recipe.ingredients.filter((i) => !i.have);

  async function save() {
    setBusy(true);
    const supabase = createClient();
    const { data: auth } = await supabase.auth.getUser();
    const { data, error } = await supabase
      .from("recipes")
      .insert({
        user_id: auth.user?.id,
        title: recipe.title,
        cuisine: recipe.cuisine,
        diet: recipe.diet_tags.join(", "),
        total_minutes: total,
        data: recipe,
      })
      .select("id")
      .single();
    setBusy(false);
    if (error) return toast.error("Couldn't save the recipe. Try again.");
    setSavedId(data.id);
    toast.success("Saved to My recipes", { action: { label: "Open", onClick: () => router.push(`/recipes/${data.id}`) } });
  }

  async function update(fields: Record<string, unknown>) {
    if (!savedId) return;
    const { error } = await createClient().from("recipes").update(fields).eq("id", savedId);
    if (error) toast.error("Couldn't save that change.");
  }

  async function remove() {
    if (!savedId) return;
    const { error } = await createClient().from("recipes").delete().eq("id", savedId);
    if (error) return toast.error("Couldn't delete the recipe.");
    toast.success("Recipe deleted");
    router.replace("/recipes");
    router.refresh();
  }

  return (
    <article className="flex flex-col gap-6">
      {/* Title block */}
      <Panel className="p-6 sm:p-8">
        <div className="flex flex-wrap gap-1.5">
          <Tag tone="accent">{recipe.cuisine}</Tag>
          {recipe.diet_tags.map((d) => (
            <Tag key={d}>{titleCase(d)}</Tag>
          ))}
        </div>
        <h2 className="mt-3 text-[2rem] sm:text-[2.4rem] leading-[1.05] font-bold tracking-[-0.03em]">{recipe.title}</h2>
        <p className="mt-3 recipe-text text-ink-soft max-w-2xl">{recipe.description}</p>

        <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3 text-sm">
          <Fact icon={<Clock className="size-4" />} label="Total" value={minutesLabel(total)} />
          <Fact icon={<Timer className="size-4" />} label="Prep" value={minutesLabel(recipe.prep_minutes)} />
          <Fact icon={<Flame className="size-4" />} label="Level" value={titleCase(recipe.difficulty)} />
          <Fact
            icon={<span className="text-xs font-bold">kcal</span>}
            label="Per serving"
            value={`${recipe.nutrition.calories} kcal, ${recipe.nutrition.protein_g} g protein`}
          />
        </dl>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button onClick={() => setCookMode(true)}>
            <ChefHat className="size-4" aria-hidden /> Start cooking
          </Button>
          {savedId ? (
            <Button variant="secondary" disabled>
              <Check className="size-4" aria-hidden /> Saved
            </Button>
          ) : (
            <Button variant="secondary" onClick={save} disabled={busy}>
              <Bookmark className="size-4" aria-hidden /> {busy ? "Saving…" : "Save recipe"}
            </Button>
          )}
        </div>
      </Panel>

      {/* Running timers */}
      {timers.timers.length > 0 && (
        <div className="flex flex-wrap gap-2" role="status" aria-live="polite">
          {timers.timers.map((t) => (
            <button
              key={t.id}
              onClick={() => timers.cancel(t.id)}
              title="Dismiss timer"
              className={cn(
                "rounded-full px-4 py-2 text-sm font-semibold tabular-nums",
                t.done ? "bg-chili text-white animate-pulse" : "bg-turmeric-soft text-ink",
              )}
            >
              {t.label}: {t.done ? "done!" : formatClock(t.endsAt - timers.now)}
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[22rem_1fr] items-start">
        {/* Ingredients */}
        <Panel className="p-6 lg:sticky lg:top-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg">Ingredients</h3>
            <div className="flex items-center gap-1" aria-label="Servings">
              <button
                className="size-8 rounded-full border border-line-strong grid place-items-center disabled:opacity-40"
                onClick={() => setServings((s) => Math.max(1, s - 1))}
                disabled={servings <= 1}
                aria-label="Fewer servings"
              >
                <Minus className="size-3.5" />
              </button>
              <span className="w-20 text-center text-sm font-medium tabular-nums">{servings} serving{servings > 1 ? "s" : ""}</span>
              <button
                className="size-8 rounded-full border border-line-strong grid place-items-center disabled:opacity-40"
                onClick={() => setServings((s) => Math.min(12, s + 1))}
                disabled={servings >= 12}
                aria-label="More servings"
              >
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>
          {missing.length > 0 && (
            <p className="mt-2 text-sm text-muted">
              You need {missing.length} item{missing.length > 1 ? "s" : ""} you didn’t list, marked with a dot.
            </p>
          )}
          <ul className="mt-4 flex flex-col">
            {recipe.ingredients.map((ing, i) => {
              const on = checked.has(i);
              return (
                <li key={i}>
                  <label className="flex items-start gap-3 py-2 border-b border-line last:border-0 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={on}
                      onChange={() =>
                        setChecked((s) => {
                          const n = new Set(s);
                          if (n.has(i)) n.delete(i);
                          else n.add(i);
                          return n;
                        })
                      }
                      className="mt-1 size-4 accent-[var(--color-accent)]"
                    />
                    <span className={cn("flex-1 text-[0.9375rem]", on && "line-through text-muted")}>
                      {ing.quantity ? (
                        <span className="font-semibold tabular-nums">{`${formatQuantity(ing.quantity, factor)} ${ing.unit}`.trim()} </span>
                      ) : null}
                      {ing.name}
                      {!ing.quantity && <span className="text-muted">, to taste</span>}
                      {ing.note && <span className="text-muted">, {ing.note}</span>}
                    </span>
                    {!ing.have && <span className="mt-2 size-2 rounded-full bg-turmeric shrink-0" title="Not in your list" aria-label="Not in your list" />}
                  </label>
                </li>
              );
            })}
          </ul>
          {recipe.substitutions.length > 0 && (
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer font-medium text-accent">Swaps if you’re missing something</summary>
              <ul className="mt-2 flex flex-col gap-1.5 text-ink-soft">
                {recipe.substitutions.map((s) => (
                  <li key={s.ingredient}>
                    <span className="font-medium text-ink">{s.ingredient}:</span> {s.swap}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </Panel>

        {/* Method */}
        <div className="flex flex-col gap-6">
          <Panel className="p-6">
            <h3 className="font-bold text-lg">Method</h3>
            <ol className="mt-4 flex flex-col gap-5">
              {recipe.steps.map((s, i) => {
                const done = doneSteps.has(i);
                return (
                  <li key={i} className="grid grid-cols-[2.25rem_1fr] gap-3">
                    <button
                      onClick={() =>
                        setDoneSteps((d) => {
                          const n = new Set(d);
                          if (n.has(i)) n.delete(i);
                          else n.add(i);
                          return n;
                        })
                      }
                      aria-label={done ? `Mark step ${i + 1} not done` : `Mark step ${i + 1} done`}
                      className={cn(
                        "size-9 rounded-full grid place-items-center font-bold text-sm border-2",
                        done ? "bg-accent border-accent text-white" : "border-line-strong text-ink-soft",
                      )}
                    >
                      {done ? <Check className="size-4" /> : i + 1}
                    </button>
                    <div className={cn(done && "opacity-50")}>
                      <p className="recipe-text">{s.instruction}</p>
                      {s.tip && <p className="mt-1 text-sm text-muted italic font-serif">{s.tip}</p>}
                      {s.minutes > 0 && (
                        <button
                          onClick={() => timers.start(`Step ${i + 1}`, s.minutes)}
                          className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-turmeric-soft px-3 py-1 text-sm font-medium hover:bg-turmeric/30"
                        >
                          <Timer className="size-3.5" aria-hidden /> Start {s.minutes} min timer
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </Panel>

          {recipe.tips.length > 0 && (
            <Panel className="p-6 bg-turmeric-soft/60 border-turmeric/30">
              <h3 className="font-bold">Guruji’s tips</h3>
              <ul className="mt-2 flex flex-col gap-2 recipe-text text-base">
                {recipe.tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </Panel>
          )}

          {savedId && saved && (
            <Panel className="p-6">
              <h3 className="font-bold">Your notes</h3>
              <div className="mt-3 flex items-center gap-1" role="radiogroup" aria-label="Your rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    onClick={() => {
                      setRating(n);
                      update({ rating: n });
                    }}
                  >
                    <Star className={cn("size-6", rating && n <= rating ? "fill-turmeric text-turmeric" : "text-line-strong")} />
                  </button>
                ))}
                <span className="ml-3 text-sm text-muted">Cooked {saved.cooked_count} time{saved.cooked_count === 1 ? "" : "s"}</span>
              </div>
              <Textarea
                className="mt-4"
                rows={3}
                placeholder="What would you change next time?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                onBlur={() => update({ notes: notes.trim() || null })}
                aria-label="Your notes"
              />
              <div className="mt-4 flex justify-between">
                <Button variant="secondary" size="sm" onClick={() => update({ cooked_count: saved.cooked_count + 1 }).then(() => router.refresh())}>
                  I cooked this
                </Button>
                <Button variant="ghost" size="sm" onClick={remove}>
                  <Trash2 className="size-4" aria-hidden /> Delete
                </Button>
              </div>
            </Panel>
          )}
        </div>
      </div>

      {cookMode && <CookMode recipe={recipe} factor={factor} timers={timers} onClose={() => setCookMode(false)} />}
    </article>
  );
}

function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="size-8 rounded-full bg-accent-soft text-accent grid place-items-center" aria-hidden>
        {icon}
      </span>
      <div>
        <dt className="text-muted text-xs">{label}</dt>
        <dd className="font-semibold">{value}</dd>
      </div>
    </div>
  );
}
