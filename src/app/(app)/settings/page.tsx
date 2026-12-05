import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader, PageSkeleton } from "@/components/ui/misc";
import { getSession } from "@/lib/supabase/server";
import { DEFAULT_PROFILE, type ProfileRow } from "@/lib/types";
import { PreferencesForm } from "./preferences-form";

export const metadata: Metadata = { title: "Preferences" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Preferences" description="Defaults Guruji uses for every recipe and meal plan. You can still change them each time." />
      <Suspense fallback={<PageSkeleton />}>
        <Loader />
      </Suspense>
    </>
  );
}

async function Loader() {
  const { supabase, user } = await getSession();
  const { data } = await supabase.from("profiles").select("*").eq("id", user!.id).maybeSingle();
  return <PreferencesForm email={user!.email ?? ""} profile={(data as ProfileRow | null) ?? { id: user!.id, ...DEFAULT_PROFILE }} />;
}
