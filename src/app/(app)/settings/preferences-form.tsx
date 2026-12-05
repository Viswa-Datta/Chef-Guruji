"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, Input, Segmented, Select } from "@/components/ui/fields";
import { Panel } from "@/components/ui/misc";
import { CUISINES, DIETS } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/client";
import type { ProfileRow } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PreferencesForm({ email, profile }: { email: string; profile: ProfileRow }) {
  const router = useRouter();
  const [p, setP] = useState(profile);
  const [avoid, setAvoid] = useState(profile.avoid.join(", "));
  const [busy, setBusy] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await createClient()
      .from("profiles")
      .update({
        full_name: p.full_name?.trim() || null,
        diet: p.diet,
        cuisines: p.cuisines,
        spice_level: p.spice_level,
        servings: p.servings,
        avoid: avoid
          .split(",")
          .map((a) => a.trim().toLowerCase())
          .filter(Boolean)
          .slice(0, 30),
      })
      .eq("id", p.id);
    setBusy(false);
    if (error) return toast.error("Couldn't save your preferences.");
    toast.success("Preferences saved");
    router.refresh();
  }

  function toggleCuisine(c: string) {
    setP((cur) => ({
      ...cur,
      cuisines: cur.cuisines.includes(c) ? cur.cuisines.filter((x) => x !== c) : [...cur.cuisines, c],
    }));
  }

  return (
    <form onSubmit={save} className="max-w-2xl">
      <Panel className="p-6 flex flex-col gap-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email">
            <Input value={email} disabled />
          </Field>
          <Field label="Name" htmlFor="name">
            <Input id="name" value={p.full_name ?? ""} onChange={(e) => setP({ ...p, full_name: e.target.value })} />
          </Field>
        </div>

        <Field label="Diet" htmlFor="diet">
          <Select id="diet" value={p.diet} onChange={(e) => setP({ ...p, diet: e.target.value })}>
            {DIETS.map((d) => (
              <option key={d.value} value={d.value}>
                {d.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Favourite cuisines" hint="The first one you pick is the default on the Cook page.">
          <div className="flex flex-wrap gap-1.5">
            {CUISINES.filter((c) => c !== "Any").map((c) => {
              const on = p.cuisines.includes(c);
              return (
                <button
                  type="button"
                  key={c}
                  aria-pressed={on}
                  onClick={() => toggleCuisine(c)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm",
                    on ? "bg-accent border-accent text-white" : "border-line-strong hover:border-accent",
                  )}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </Field>

        <Field label="Spice level">
          <Segmented
            name="Spice level"
            value={p.spice_level}
            onChange={(v) => setP({ ...p, spice_level: v })}
            options={[
              { value: "mild", label: "Mild" },
              { value: "medium", label: "Medium" },
              { value: "hot", label: "Hot" },
            ]}
          />
        </Field>

        <Field label={`Usual servings: ${p.servings}`} htmlFor="servings">
          <input
            id="servings"
            type="range"
            min={1}
            max={8}
            value={p.servings}
            onChange={(e) => setP({ ...p, servings: Number(e.target.value) })}
            className="accent-[var(--color-accent)]"
          />
        </Field>

        <Field
          label="Never use"
          htmlFor="avoid"
          hint="Allergies or things you dislike, separated by commas. Guruji leaves these out of every recipe."
        >
          <Input id="avoid" value={avoid} onChange={(e) => setAvoid(e.target.value)} placeholder="peanuts, mushrooms, coconut" />
        </Field>

        <div className="flex justify-end">
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save preferences"}
          </Button>
        </div>
      </Panel>
    </form>
  );
}
