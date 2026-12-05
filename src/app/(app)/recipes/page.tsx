import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Clock, Star } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, PageHeader, PageSkeleton, Tag } from "@/components/ui/misc";
import { getSession } from "@/lib/supabase/server";
import type { RecipeRow } from "@/lib/types";
import { formatDate, minutesLabel } from "@/lib/utils";

export const metadata: Metadata = { title: "My recipes" };

export default function RecipesPage() {
  return (
    <>
      <PageHeader
        title="My recipes"
        description="Everything you’ve saved, with your ratings and notes."
        actions={<ButtonLink href="/cook">Cook something new</ButtonLink>}
      />
      <Suspense fallback={<PageSkeleton />}>
        <List />
      </Suspense>
    </>
  );
}

async function List() {
  const { supabase } = await getSession();
  const { data } = await supabase
    .from("recipes")
    .select("id, title, cuisine, diet, total_minutes, rating, cooked_count, created_at, data->>description")
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as (Omit<RecipeRow, "data" | "notes"> & { description: string | null })[];

  if (!rows.length) {
    return (
      <EmptyState
        title="No saved recipes yet"
        body="When Guruji writes a recipe you like, press Save recipe and it lands here."
        action={<ButtonLink href="/cook">Find something to cook</ButtonLink>}
      />
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((r) => (
        <li key={r.id}>
          <Link
            href={`/recipes/${r.id}`}
            className="h-full rounded-panel border border-line bg-surface p-5 flex flex-col hover:border-accent transition-colors"
          >
            <div className="flex items-center justify-between text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3.5" aria-hidden /> {minutesLabel(r.total_minutes)}
              </span>
              {r.rating ? (
                <span className="inline-flex items-center gap-0.5" aria-label={`${r.rating} of 5 stars`}>
                  {Array.from({ length: r.rating }, (_, i) => (
                    <Star key={i} className="size-3.5 fill-turmeric text-turmeric" aria-hidden />
                  ))}
                </span>
              ) : null}
            </div>
            <h2 className="mt-2 text-lg font-bold leading-snug">{r.title}</h2>
            {r.description && <p className="mt-1.5 text-sm text-ink-soft font-serif line-clamp-2">{r.description}</p>}
            <div className="mt-auto pt-4 flex flex-wrap items-center gap-1.5 text-xs text-muted">
              {r.cuisine && <Tag tone="accent">{r.cuisine}</Tag>}
              {r.cooked_count > 0 && <Tag>Cooked {r.cooked_count}×</Tag>}
              <span className="ml-auto">{formatDate(r.created_at)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
