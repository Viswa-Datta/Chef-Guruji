import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import { RecipeView } from "@/components/recipe-view";
import { PageSkeleton } from "@/components/ui/misc";
import { getSession } from "@/lib/supabase/server";
import type { RecipeRow } from "@/lib/types";

export const metadata: Metadata = { title: "Recipe" };

export default function Page({ params }: PageProps<"/recipes/[id]">) {
  return (
    <>
      <Link href="/recipes" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink mb-4">
        <ChevronLeft className="size-4" aria-hidden /> My recipes
      </Link>
      <Suspense fallback={<PageSkeleton />}>
        <Loader params={params} />
      </Suspense>
    </>
  );
}

async function Loader({ params }: { params: PageProps<"/recipes/[id]">["params"] }) {
  const { id } = await params;
  const { supabase } = await getSession();
  const { data } = await supabase.from("recipes").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const r = data as RecipeRow;
  return <RecipeView recipe={r.data} saved={{ id: r.id, rating: r.rating, notes: r.notes, cooked_count: r.cooked_count }} />;
}
