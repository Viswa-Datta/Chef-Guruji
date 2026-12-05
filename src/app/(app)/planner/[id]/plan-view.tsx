"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ClipboardCopy, Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/misc";
import type { GroceryState } from "@/lib/schemas";
import { createClient } from "@/lib/supabase/client";
import type { PlanRow } from "@/lib/types";
import { cn, minutesLabel, titleCase } from "@/lib/utils";

export function PlanView({ row }: { row: PlanRow }) {
  const router = useRouter();
  const [grocery, setGrocery] = useState<GroceryState>(row.grocery);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const plan = row.plan;

  const all = grocery.flatMap((g) => g.items);
  const left = all.filter((i) => !i.done).length;

  async function toggle(ai: number, ii: number) {
    const next = grocery.map((g, gi) =>
      gi !== ai ? g : { ...g, items: g.items.map((it, k) => (k === ii ? { ...it, done: !it.done } : it)) },
    );
    setGrocery(next);
    const { error } = await createClient().from("meal_plans").update({ grocery: next }).eq("id", row.id);
    if (error) toast.error("Couldn't save that tick.");
  }

  async function copyList() {
    const text = grocery
      .map((g) => {
        const items = g.items.filter((i) => !i.done);
        return items.length ? `${g.aisle}\n${items.map((i) => `- ${i.name} (${i.quantity})`).join("\n")}` : "";
      })
      .filter(Boolean)
      .join("\n\n");
    await navigator.clipboard.writeText(`${plan.title}: grocery list\n\n${text}`);
    toast.success("Grocery list copied. Paste it into Notes or WhatsApp.");
  }

  async function remove() {
    const { error } = await createClient().from("meal_plans").delete().eq("id", row.id);
    if (error) return toast.error("Couldn't delete the plan.");
    toast.success("Plan deleted");
    router.replace("/planner");
    router.refresh();
  }

  return (
    <div>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <h1 className="text-[2rem] leading-tight font-bold tracking-[-0.025em]">{plan.title}</h1>
          <p className="mt-1 text-muted">
            {plan.days.length} days. Tap any dish to get its full recipe.
          </p>
        </div>
        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted">Delete this plan?</span>
            <Button size="sm" variant="danger" onClick={remove}>
              Delete
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(false)}>
              Keep
            </Button>
          </div>
        ) : (
          <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(true)}>
            <Trash2 className="size-4" aria-hidden /> Delete plan
          </Button>
        )}
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] items-start">
        <div className="flex flex-col gap-4">
          {plan.days.map((d) => (
            <Panel key={d.day} className="p-5">
              <h2 className="font-bold text-lg">{d.day}</h2>
              <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                {d.meals.map((m) => (
                  <li key={m.meal + m.title}>
                    <Link
                      href={`/cook?dish=${encodeURIComponent(m.title)}`}
                      className="block h-full rounded-[14px] border border-line p-4 hover:border-accent transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs text-muted">
                        <span className="font-semibold text-accent">{titleCase(m.meal)}</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3" aria-hidden /> {minutesLabel(m.minutes)}
                        </span>
                      </div>
                      <div className="mt-1 font-semibold leading-snug">{m.title}</div>
                      <p className="mt-1 text-sm text-ink-soft font-serif">{m.description}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </Panel>
          ))}

          {plan.prep_tips.length > 0 && (
            <Panel className="p-5 bg-turmeric-soft/60 border-turmeric/30">
              <h2 className="font-bold">Batch-prep tips</h2>
              <ul className="mt-2 flex flex-col gap-1.5 recipe-text text-base">
                {plan.prep_tips.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </Panel>
          )}
        </div>

        <Panel className="p-5 lg:sticky lg:top-6">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Grocery list</h2>
            <span className="text-sm text-muted">{left === 0 ? "All bought" : `${left} to buy`}</span>
          </div>
          <div className="mt-4 flex flex-col gap-5">
            {grocery.map((g, ai) => (
              <section key={g.aisle}>
                <h3 className="text-sm font-semibold text-muted mb-1">{g.aisle}</h3>
                <ul>
                  {g.items.map((it, ii) => (
                    <li key={it.name}>
                      <label className="flex items-center gap-3 py-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={it.done}
                          onChange={() => toggle(ai, ii)}
                          className="size-4 accent-[var(--color-accent)]"
                        />
                        <span className={cn("flex-1 text-[0.9375rem]", it.done && "line-through text-muted")}>{it.name}</span>
                        <span className="text-sm text-muted tabular-nums">{it.quantity}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <Button variant="secondary" size="sm" className="mt-5 w-full" onClick={copyList} disabled={left === 0}>
            {left === 0 ? <Check className="size-4" aria-hidden /> : <ClipboardCopy className="size-4" aria-hidden />}
            {left === 0 ? "Nothing left to buy" : "Copy what’s left"}
          </Button>
        </Panel>
      </div>
    </div>
  );
}
