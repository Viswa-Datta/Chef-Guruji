import type { Metadata } from "next";
import { Logo } from "@/components/logo";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <div className="flex-1 px-5 sm:px-8 py-10">
      <div className="max-w-2xl mx-auto">
        <Logo />
        <h1 className="mt-10 text-3xl font-bold tracking-[-0.025em]">Privacy policy</h1>
        <p className="mt-2 text-sm text-muted">Last updated December 5, 2026</p>

        <div className="mt-8 flex flex-col gap-6 recipe-text text-base">
          <section>
            <h2 className="font-sans font-bold text-lg">What Chef Guruji stores</h2>
            <p className="mt-2">
              When you create an account we store your email address and name. If you sign in with Google, we receive your
              name, email address and profile picture from Google and nothing else. We also store what you choose to save in
              the app: your cooking preferences, pantry items, saved recipes with your ratings and notes, and meal plans.
            </p>
          </section>
          <section>
            <h2 className="font-sans font-bold text-lg">Photos and AI</h2>
            <p className="mt-2">
              Ingredient lists, preferences and fridge photos you submit are sent to Google’s Gemini API to generate
              recipes and meal plans. Fridge photos are processed once and are not stored by Chef Guruji.
            </p>
          </section>
          <section>
            <h2 className="font-sans font-bold text-lg">Where it’s kept and who can see it</h2>
            <p className="mt-2">
              Your data is stored with Supabase. Each account can only read its own data. We don’t sell your data, show
              ads, or share it with anyone except the services needed to run the app (Supabase for storage and sign-in,
              Google Gemini for AI, Vercel for hosting).
            </p>
          </section>
          <section>
            <h2 className="font-sans font-bold text-lg">Deleting your data</h2>
            <p className="mt-2">
              You can delete saved recipes, pantry items and meal plans in the app at any time. To delete your whole
              account and everything in it, email gudapativiswadatta@gmail.com from the address you signed up with.
            </p>
          </section>
          <section>
            <h2 className="font-sans font-bold text-lg">Contact</h2>
            <p className="mt-2">Questions about this policy: gudapativiswadatta@gmail.com.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
