"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Clock, Loader2, Plus, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { RecipeView } from "@/components/recipe-view";
import { Button } from "@/components/ui/button";
import { Field, Input, Segmented, Select } from "@/components/ui/fields";
import { Panel, Skeleton, Tag } from "@/components/ui/misc";
import { postJson } from "@/lib/fetcher";
import { CUISINES, DIETS, type Recipe, type RecipeIdea } from "@/lib/schemas";
import type { PantryRow, ProfileRow } from "@/lib/types";
import { cn, minutesLabel } from "@/lib/utils";

const TIME_OPTIONS = [
  { value: 0, label: "Any time" },
  { value: 20, label: "20 min" },
  { value: 30, label: "30 min" },
  { value: 45, label: "45 min" },
  { value: 60, label: "1 hour" },
];

export function Kitchen({ profile, pantry, dish }: { profile: ProfileRow; pantry: PantryRow[]; dish: string | null }) {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [diet, setDiet] = useState(profile.diet);
  const [cuisine, setCuisine] = useState<string>(profile.cuisines[0] ?? "Any");
  const [maxMinutes, setMaxMinutes] = useState(0);
  const [servings, setServings] = useState(profile.servings);
  const [spice, setSpice] = useState(profile.spice_level);
  const [scanning, setScanning] = useState(false);
  const [ideas, setIdeas] = useState<RecipeIdea[] | null>(null);
  const [loadingIdeas, setLoadingIdeas] = useState(false);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loadingRecipe, setLoadingRecipe] = useState<string | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const startedDish = useRef(false);

  const prefs = {
    diet,
    cuisine,
    max_minutes: maxMinutes || undefined,
    servings,
    spice_level: spice,
    avoid: profile.avoid,
  };

  function add(names: string[]) {
    setIngredients((cur) => {
      const have = new Set(cur.map((c) => c.toLowerCase()));
      const fresh = names.map((n) => n.trim().toLowerCase()).filter((n) => n && !have.has(n));
      return [...cur, ...new Set(fresh)];
    });
  }

  function addDraft() {
    // Accept "rice, onion, tomato" in one go.
    add(draft.split(/[,\n]/));
    setDraft("");
  }

  async function scan(file: File) {
    setScanning(true);
    try {
      const form = new FormData();
      form.set("photo", file);
      const res = await fetch("/api/scan", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const names: string[] = data.ingredients.map((i: { name: string }) => i.name);
      if (!names.length) toast.message("I couldn't spot any ingredients. Try a closer, brighter photo.");
      else {
        add(names);
        toast.success(`Found ${names.length} ingredient${names.length > 1 ? "s" : ""}`, { description: data.note || undefined });
      }
    } catch (err) {
      toast.error((err as Error).message || "Couldn't read the photo.");
    } finally {
      setScanning(false);
      if (photoRef.current) photoRef.current.value = "";
    }
  }

  async function getIdeas() {
    if (!ingredients.length) return toast.error("Add a few ingredients first.");
    setLoadingIdeas(true);
    setRecipe(null);
    try {
      const res = await postJson<{ ideas: RecipeIdea[] }>("/api/ideas", { ingredients, prefs });
      setIdeas(res.ideas);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoadingIdeas(false);
    }
  }

  async function getRecipe(title: string, description?: string) {
    setLoadingRecipe(title);
    try {
      const res = await postJson<{ recipe: Recipe }>("/api/recipe", { dish: title, description, ingredients, prefs });
      setRecipe(res.recipe);
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setLoadingRecipe(null);
    }
  }

  // Coming from the meal planner with ?dish=...: write that recipe straight away.
  useEffect(() => {
    if (dish && !startedDish.current) {
      startedDish.current = true;
      getRecipe(dish);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dish]);

  const pantrySuggestions = pantry.filter((p) => !ingredients.includes(p.name.toLowerCase()));

  return (
    <div>
      <header className="mb-8">
        <h1 className="text-[2.2rem] sm:text-[2.6rem] leading-[1.02] font-bold tracking-[-0.035em]">What’s in your kitchen?</h1>
        <p className="mt-2 text-muted max-w-xl">
          Add what you have, or snap your fridge. Guruji suggests three dishes, then writes the one you pick.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] items-start">
        {/* Ingredients */}
        <Panel className="p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addDraft();
            }}
            className="flex gap-2"
          >
            <label htmlFor="ingredient" className="sr-only">
              Add an ingredient
            </label>
            <Input
              id="ingredient"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Type an ingredient, or several separated by commas"
              className="h-12 text-base"
              autoComplete="off"
            />
            <Button type="submit" size="lg" variant="secondary" disabled={!draft.trim()} aria-label="Add ingredient">
              <Plus className="size-5" aria-hidden />
              <span className="hidden sm:inline">Add</span>
            </Button>
          </form>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => photoRef.current?.click()} disabled={scanning}>
              {scanning ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Camera className="size-4" aria-hidden />}
              {scanning ? "Looking at your photo…" : "Scan a fridge photo"}
            </Button>
            <input
              ref={photoRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => e.target.files?.[0] && scan(e.target.files[0])}
            />
            {ingredients.length > 0 && (
              <Button variant="ghost" size="sm" onClick={() => setIngredients([])}>
                Clear all
              </Button>
            )}
          </div>

          {/* The tray */}
          <div className="mt-5 min-h-28 rounded-[20px] bg-paper border border-line p-4">
            {ingredients.length ? (
              <ul className="flex flex-wrap gap-2" aria-label="Your ingredients" aria-live="polite">
                {ingredients.map((ing) => (
                  <li key={ing}>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-surface border border-line-strong pl-3.5 pr-1.5 py-1.5 text-[0.9375rem]">
                      {ing}
                      <button
                        onClick={() => setIngredients((cur) => cur.filter((c) => c !== ing))}
                        className="size-6 rounded-full grid place-items-center text-muted hover:bg-chili-soft hover:text-chili"
                        aria-label={`Remove ${ing}`}
                      >
                        <X className="size-3.5" />
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted text-center py-6">Your ingredients will appear here.</p>
            )}
          </div>

          {pantrySuggestions.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">From your pantry</span>
                <button className="text-sm text-accent hover:underline" onClick={() => add(pantrySuggestions.map((p) => p.name))}>
                  Add all
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {pantrySuggestions.slice(0, 24).map((p) => (
                  <button
                    key={p.id}
                    onClick={() => add([p.name])}
                    className="rounded-full border border-dashed border-line-strong px-3 py-1 text-sm text-ink-soft hover:border-accent hover:text-accent"
                  >
                    + {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </Panel>

        {/* Preferences */}
        <Panel className="p-6 flex flex-col gap-5">
          <Field label="Diet" htmlFor="diet">
            <Select id="diet" value={diet} onChange={(e) => setDiet(e.target.value)}>
              {DIETS.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Cuisine" htmlFor="cuisine">
            <Select id="cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)}>
              {CUISINES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </Field>
          <Field label="Time" htmlFor="time">
            <Select id="time" value={maxMinutes} onChange={(e) => setMaxMinutes(Number(e.target.value))}>
              {TIME_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label={`Servings: ${servings}`} htmlFor="servings">
            <input
              id="servings"
              type="range"
              min={1}
              max={8}
              value={servings}
              onChange={(e) => setServings(Number(e.target.value))}
              className="accent-[var(--color-accent)]"
            />
          </Field>
          <Field label="Spice">
            <Segmented
              name="Spice level"
              value={spice}
              onChange={setSpice}
              options={[
                { value: "mild", label: "Mild" },
                { value: "medium", label: "Medium" },
                { value: "hot", label: "Hot" },
              ]}
            />
          </Field>
          {profile.avoid.length > 0 && (
            <p className="text-xs text-muted">Always avoiding: {profile.avoid.join(", ")}. Change this in Preferences.</p>
          )}
          <Button size="lg" onClick={getIdeas} disabled={loadingIdeas || !ingredients.length}>
            {loadingIdeas ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Sparkles className="size-5" aria-hidden />}
            {loadingIdeas ? "Thinking of dishes…" : "Suggest dishes"}
          </Button>
        </Panel>
      </div>

      {/* Results */}
      <div ref={resultRef} className="scroll-mt-6 mt-10">
        {loadingIdeas && (
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-52" />
            <Skeleton className="h-52" />
            <Skeleton className="h-52" />
          </div>
        )}

        {ideas && !loadingIdeas && (
          <section aria-label="Dish ideas">
            <h2 className="text-xl font-bold mb-4">Pick a dish</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {ideas.map((idea) => {
                const active = recipe?.title === idea.title || loadingRecipe === idea.title;
                return (
                  <button
                    key={idea.title}
                    onClick={() => getRecipe(idea.title, idea.description)}
                    disabled={!!loadingRecipe}
                    className={cn(
                      "text-left rounded-panel border bg-surface p-5 transition-colors flex flex-col disabled:cursor-wait",
                      active ? "border-accent ring-2 ring-accent/20" : "border-line hover:border-accent",
                    )}
                  >
                    <div className="flex items-center gap-2 text-sm text-muted">
                      <Clock className="size-3.5" aria-hidden /> {minutesLabel(idea.total_minutes)}, {idea.difficulty}
                    </div>
                    <h3 className="mt-2 text-lg font-bold leading-snug">{idea.title}</h3>
                    <p className="mt-1.5 text-sm text-ink-soft font-serif">{idea.description}</p>
                    <div className="mt-auto pt-4 flex flex-wrap gap-1">
                      <Tag tone="accent">{idea.cuisine}</Tag>
                      {idea.extra_needed.length > 0 ? (
                        <Tag tone="turmeric">Need {idea.extra_needed.length} more</Tag>
                      ) : (
                        <Tag tone="accent">Nothing to buy</Tag>
                      )}
                    </div>
                    <span className="mt-4 text-sm font-semibold text-accent">
                      {loadingRecipe === idea.title ? "Writing the recipe…" : active ? "Showing below" : "Get the recipe"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {loadingRecipe && !ideas && (
          <div aria-busy="true">
            <p className="text-muted mb-4">Writing the recipe for {loadingRecipe}…</p>
            <Skeleton className="h-64" />
          </div>
        )}

        {recipe && (
          <div className="mt-10">
            <RecipeView key={recipe.title} recipe={recipe} />
          </div>
        )}
      </div>
    </div>
  );
}
