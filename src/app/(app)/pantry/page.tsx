import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, PageSkeleton } from "@/components/ui/misc";
import { getSession } from "@/lib/supabase/server";
import type { PantryRow } from "@/lib/types";
import { PantryManager } from "./pantry-manager";

export const metadata: Metadata = { title: "Pantry" };

export default function PantryPage() {
  return (
    <>
      <PageHeader
        title="Pantry"
        description="What you usually keep at home. It shows up as one-tap suggestions when you cook, and stays off your grocery lists."
      />
      <Suspense fallback={<PageSkeleton />}>
        <Loader />
      </Suspense>
    </>
  );
}

async function Loader() {
  const { supabase, user } = await getSession();
  const { data } = await supabase.from("pantry_items").select("id, name, category, created_at").order("name");
  return <PantryManager userId={user!.id} initial={(data ?? []) as PantryRow[]} />;
}
