import Link from "next/link";
import { Camera, CalendarDays, ChefHat, ShoppingBasket } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/logo";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col">
      <header className="px-5 sm:px-8 lg:px-12 py-5 flex items-center justify-between max-w-7xl w-full mx-auto">
        <Logo />
        <nav className="flex items-center gap-2">
          <Link href="/login" className="text-[0.9375rem] text-ink-soft hover:text-ink px-3 py-2">
            Sign in
          </Link>
          <ButtonLink href="/login" size="sm">
            Start cooking
          </ButtonLink>
        </nav>
      </header>

      <main className="flex-1">
        <section className="px-5 sm:px-8 lg:px-12 pt-8 pb-20 max-w-7xl mx-auto grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
          <div className="max-w-xl">
            <h1 className="text-[2.8rem] sm:text-[3.8rem] leading-[0.98] font-bold tracking-[-0.045em]">
              Cook with what’s already in your kitchen.
            </h1>
            <p className="mt-6 text-lg text-ink-soft leading-relaxed max-w-[32rem]">
              Tell Chef Guruji what you have, or snap a photo of your fridge. You get three dishes that fit your diet, a
              full recipe with timers, and a week of meals with one grocery list.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/login" size="lg">
                Find something to cook
              </ButtonLink>
              <ButtonLink href="#how" size="lg" variant="secondary">
                How it works
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm text-muted">Free. Vegetarian, vegan, Jain and gluten-free aware.</p>
          </div>

          <MasalaDabba />
        </section>

        <section id="how" className="bg-surface border-y border-line">
          <div className="px-5 sm:px-8 lg:px-12 py-20 max-w-7xl mx-auto">
            <h2 className="text-[2rem] font-bold tracking-[-0.03em] max-w-xl">From fridge to plate in three taps</h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-3">
              {[
                ["Add what you have", "Type a few ingredients or photograph your fridge. Your pantry staples are one tap away."],
                ["Pick one of three dishes", "Each idea shows the time it takes and how many extra things you’d need to buy."],
                ["Cook step by step", "Scale servings, start timers on any step, and turn on cook mode to have each step read aloud."],
              ].map(([t, b], i) => (
                <li key={t}>
                  <span className="size-10 rounded-full bg-turmeric text-ink font-bold grid place-items-center">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-bold">{t}</h3>
                  <p className="mt-2 text-ink-soft leading-relaxed">{b}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="px-5 sm:px-8 lg:px-12 py-20 max-w-7xl mx-auto">
          <h2 className="text-[2rem] font-bold tracking-[-0.03em]">Everything a home cook needs</h2>
          <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {[
              [Camera, "Fridge photo scan", "Point your phone at an open fridge and Guruji lists the ingredients it can see."],
              [ChefHat, "Cook mode", "Big text, one step at a time, read aloud, with the screen kept awake."],
              [CalendarDays, "Meal planner", "Plan up to a week of breakfasts, lunches and dinners that reuse ingredients."],
              [ShoppingBasket, "One grocery list", "Every ingredient for the plan, grouped by aisle, minus what’s in your pantry."],
            ].map(([Icon, t, b]) => {
              const I = Icon as typeof Camera;
              return (
                <div key={t as string} className="flex gap-4">
                  <span className="size-11 shrink-0 rounded-full bg-accent-soft text-accent grid place-items-center">
                    <I className="size-5" aria-hidden />
                  </span>
                  <div>
                    <h3 className="font-bold">{t as string}</h3>
                    <p className="mt-1 text-ink-soft">{b as string}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 flex flex-col sm:flex-row justify-between gap-2 text-sm text-muted">
          <span>Chef Guruji, built by Viswa Datta Gudapati.</span>
          <span className="flex gap-4">
            <Link href="/privacy" className="hover:text-ink">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-ink">
              Terms
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}

/** A masala dabba with each katori holding an ingredient, and the dish they become in the middle. */
function MasalaDabba() {
  const katoris = [
    { name: "paneer", color: "#f6efe0" },
    { name: "spinach", color: "#4f8a4b" },
    { name: "tomato", color: "#d4472f" },
    { name: "onion", color: "#b5678a" },
    { name: "garlic", color: "#efe6d2" },
    { name: "cumin", color: "#8a5a2b" },
    { name: "cream", color: "#fbf6ea" },
  ];
  return (
    <figure className="relative mx-auto w-full max-w-[30rem] aspect-square" aria-label="A masala dabba of ingredients becoming palak paneer">
      <div className="absolute inset-0 rounded-full bg-[radial-gradient(circle_at_35%_30%,#e9ede5,#bcc4b6)] shadow-[inset_0_-12px_30px_rgb(30_42_34/0.18),0_30px_60px_-30px_rgb(30_42_34/0.5)]" />
      <div className="absolute inset-[4%] rounded-full bg-[radial-gradient(circle_at_40%_35%,#f6f8f3,#d7ddd1)]" />
      {katoris.map((k, i) => {
        const a = (i / katoris.length) * Math.PI * 2 - Math.PI / 2;
        const light = ["#f6efe0", "#efe6d2", "#fbf6ea"].includes(k.color);
        return (
          <div
            key={k.name}
            className="katori absolute w-[24%] aspect-square rounded-full grid place-items-center shadow-[inset_0_6px_14px_rgb(0_0_0/0.18)] border-[5px] border-[#c9d0c3]"
            style={{
              left: `${50 + Math.cos(a) * 33}%`,
              top: `${50 + Math.sin(a) * 33}%`,
              background: k.color,
              animationDelay: `${120 + i * 70}ms`,
            }}
          >
            <span className={`text-[0.8rem] sm:text-sm font-semibold ${light ? "text-ink" : "text-white"}`}>{k.name}</span>
          </div>
        );
      })}
      <div
        className="katori absolute w-[30%] aspect-square rounded-full grid place-items-center text-center bg-accent text-white border-[5px] border-[#c9d0c3] shadow-[inset_0_6px_14px_rgb(0_0_0/0.25)]"
        style={{ left: "50%", top: "50%", animationDelay: "700ms" }}
      >
        <span className="px-2 leading-tight">
          <span className="block text-[0.7rem] text-white/70">25 min</span>
          <span className="block font-bold text-sm sm:text-base">Palak paneer</span>
        </span>
      </div>
    </figure>
  );
}
