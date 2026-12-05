import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import { PageSkeleton } from "@/components/ui/misc";
import { getSession } from "@/lib/supabase/server";
import type { PlanRow } from "@/lib/types";
import { PlanView } from "./plan-view";

export const metadata: Metadata = { title: "Meal plan" };

export default function Page({ params }: PageProps<"/planner/[id]">) {
  return (
    <>
      <Link href="/planner" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink mb-4">
        <ChevronLeft className="size-4" aria-hidden /> Meal planner
      </Link>
      <Suspense fallback={<PageSkeleton />}>
        <Loader params={params} />
      </Suspense>
    </>
  );
}

async function Loader({ params }: { params: PageProps<"/planner/[id]">["params"] }) {
  const { id } = await params;
  const { supabase } = await getSession();
  const { data } = await supabase.from("meal_plans").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return <PlanView row={data as PlanRow} />;
}
