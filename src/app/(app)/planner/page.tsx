import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader, PageSkeleton, Panel, Skeleton } from "@/components/ui/misc";
import { getSession } from "@/lib/supabase/server";
import { DEFAULT_PROFILE, type PlanRow, type ProfileRow } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import { PlanForm } from "./plan-form";

export const metadata: Metadata = { title: "Meal planner" };

export default function PlannerPage() {
  return (
    <>
      <PageHeader
        title="Meal planner"
        description="Plan a few days of meals and get one combined grocery list, minus what’s already in your pantry."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] items-start">
        <Suspense fallback={<PageSkeleton />}>
          <FormLoader />
        </Suspense>
        <div>
          <h2 className="font-semibold mb-3">Your plans</h2>
          <Suspense fallback={<Skeleton className="h-40" />}>
            <Plans />
          </Suspense>
        </div>
      </div>
    </>
  );
}

async function FormLoader() {
  const { supabase, user } = await getSession();
  const { data } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
  return <PlanForm profile={(data as ProfileRow | null) ?? { id: user!.id, ...DEFAULT_PROFILE }} />;
}

async function Plans() {
  const { supabase } = await getSession();
  const { data } = await supabase.from("meal_plans").select("id, title, plan, grocery, created_at").order("created_at", { ascending: false }).limit(20);
  const plans = (data ?? []) as PlanRow[];
  if (!plans.length) return <p className="text-sm text-muted">Plans you create will appear here.</p>;
  return (
    <Panel className="divide-y divide-line overflow-hidden">
      {plans.map((p) => {
        const items = p.grocery.flatMap((g) => g.items);
        const done = items.filter((i) => i.done).length;
        return (
          <Link key={p.id} href={`/planner/${p.id}`} className="block px-4 py-3 hover:bg-paper">
            <div className="font-medium">{p.title}</div>
            <div className="text-xs text-muted mt-0.5">
              {p.plan.days.length} days, {done}/{items.length} groceries bought. {formatDate(p.created_at)}
            </div>
          </Link>
        );
      })}
    </Panel>
  );
}
