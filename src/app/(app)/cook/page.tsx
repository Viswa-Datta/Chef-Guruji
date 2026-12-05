import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/ui/misc";
import { getSession } from "@/lib/supabase/server";
import { DEFAULT_PROFILE, type PantryRow, type ProfileRow } from "@/lib/types";
import { Kitchen } from "./kitchen";

export const metadata: Metadata = { title: "Cook" };

export default function CookPage({ searchParams }: PageProps<"/cook">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Loader searchParams={searchParams} />
    </Suspense>
  );
}

async function Loader({ searchParams }: { searchParams: PageProps<"/cook">["searchParams"] }) {
  const sp = await searchParams;
  const { supabase, user } = await getSession();
  const [{ data: profile }, { data: pantry }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle(),
    supabase.from("pantry_items").select("id, name, category, created_at").order("name"),
  ]);

  return (
    <Kitchen
      profile={(profile as ProfileRow | null) ?? { id: user!.id, ...DEFAULT_PROFILE }}
      pantry={(pantry ?? []) as PantryRow[]}
      dish={typeof sp.dish === "string" ? sp.dish.slice(0, 120) : null}
    />
  );
}
