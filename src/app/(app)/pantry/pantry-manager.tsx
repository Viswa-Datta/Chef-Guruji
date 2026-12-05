"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/fields";
import { Panel } from "@/components/ui/misc";
import { CATEGORIES, type Category } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/client";
import type { PantryRow } from "@/lib/types";
import { titleCase } from "@/lib/utils";

const STAPLES: [string, Category][] = [
  ["rice", "grains"],
  ["atta", "grains"],
  ["toor dal", "grains"],
  ["moong dal", "grains"],
  ["onion", "vegetables"],
  ["tomato", "vegetables"],
  ["potato", "vegetables"],
  ["ginger", "vegetables"],
  ["garlic", "vegetables"],
  ["green chili", "vegetables"],
  ["curd", "dairy"],
  ["milk", "dairy"],
  ["ghee", "dairy"],
  ["eggs", "protein"],
  ["garam masala", "spices"],
  ["coriander powder", "spices"],
  ["hing", "spices"],
  ["curry leaves", "spices"],
];

export function PantryManager({ userId, initial }: { userId: string; initial: PantryRow[] }) {
  const [items, setItems] = useState(initial);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("vegetables");

  async function add(entries: [string, Category][]) {
    const have = new Set(items.map((i) => i.name));
    const rows = entries
      .map(([n, c]) => ({ name: n.trim().toLowerCase(), category: c }))
      .filter((r) => r.name && !have.has(r.name))
      .map((r) => ({ ...r, user_id: userId }));
    if (!rows.length) return;
    const { data, error } = await createClient().from("pantry_items").insert(rows).select("id, name, category, created_at");
    if (error) return toast.error("Couldn't add to your pantry.");
    setItems((cur) => [...cur, ...(data as PantryRow[])].sort((a, b) => a.name.localeCompare(b.name)));
  }

  async function remove(id: string) {
    const prev = items;
    setItems((cur) => cur.filter((i) => i.id !== id));
    const { error } = await createClient().from("pantry_items").delete().eq("id", id);
    if (error) {
      setItems(prev);
      toast.error("Couldn't remove that item.");
    }
  }

  const grouped = CATEGORIES.map((c) => ({ c, list: items.filter((i) => i.category === c) })).filter((g) => g.list.length);
  const missingStaples = STAPLES.filter(([n]) => !items.some((i) => i.name === n));

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] items-start">
      <Panel className="p-6">
        <form
          className="flex flex-col sm:flex-row gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            add(name.split(",").map((n) => [n, category] as [string, Category]));
            setName("");
          }}
        >
          <label htmlFor="pantry-name" className="sr-only">
            Item
          </label>
          <Input id="pantry-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. paneer, basmati rice" />
          <label htmlFor="pantry-cat" className="sr-only">
            Category
          </label>
          <Select id="pantry-cat" value={category} onChange={(e) => setCategory(e.target.value as Category)} className="sm:w-40">
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {titleCase(c)}
              </option>
            ))}
          </Select>
          <Button type="submit" disabled={!name.trim()}>
            <Plus className="size-4" aria-hidden /> Add
          </Button>
        </form>

        {grouped.length ? (
          <div className="mt-6 flex flex-col gap-5">
            {grouped.map(({ c, list }) => (
              <section key={c}>
                <h2 className="text-sm font-semibold text-muted mb-2">
                  {titleCase(c)} <span className="font-normal">({list.length})</span>
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {list.map((i) => (
                    <li key={i.id} className="inline-flex items-center gap-1 rounded-full bg-paper border border-line pl-3.5 pr-1.5 py-1.5">
                      {i.name}
                      <button
                        onClick={() => remove(i.id)}
                        className="size-6 rounded-full grid place-items-center text-muted hover:bg-chili-soft hover:text-chili"
                        aria-label={`Remove ${i.name}`}
                      >
                        <X className="size-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <p className="mt-6 text-sm text-muted">Your pantry is empty. Add what you keep at home, or start with the staples.</p>
        )}
      </Panel>

      {missingStaples.length > 0 && (
        <Panel className="p-6">
          <h2 className="font-semibold">Common staples</h2>
          <p className="text-sm text-muted mt-1">Tap the ones you usually have.</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {missingStaples.map(([n, c]) => (
              <button
                key={n}
                onClick={() => add([[n, c]])}
                className="rounded-full border border-dashed border-line-strong px-3 py-1 text-sm hover:border-accent hover:text-accent"
              >
                + {n}
              </button>
            ))}
          </div>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => add(missingStaples)}>
            Add all staples
          </Button>
        </Panel>
      )}
    </div>
  );
}
