# Chef Guruji

Cook with what's already in your kitchen. Tell Chef Guruji what you have, or snap a photo of your fridge, and get three dishes that fit your diet, a full recipe with timers and a hands-free cook mode, plus a weekly meal plan with one grocery list.

**Live:** https://chef-guruji-app.vercel.app

Built with **Next.js 16**, **Supabase** (auth + Postgres with row-level security) and **Google Gemini**.

## Features

- **Recipe generator.** Add ingredients as chips (or paste a comma-separated list), pick diet, cuisine, time, servings and spice level, and get three different dish ideas. Each shows the time and how many extra items you'd need. Pick one for the full recipe.
- **Fridge photo scan.** Upload or take a photo of your fridge or pantry; Gemini lists the ingredients it can see. Photos are not stored.
- **Diet-aware.** Strict rules for vegetarian, eggetarian, vegan, Jain (no onion, garlic or root vegetables), gluten-free and high-protein, plus a personal "never use" list for allergies and dislikes.
- **Recipe view.** Servings scaler with cook-friendly fractions, ingredient checklist that marks what you still need, swaps, nutrition estimate, and one-tap timers on any step.
- **Cook mode.** Full screen, one step at a time, large text, each step read aloud, keyboard arrows, and the screen kept awake.
- **My recipes.** Save recipes, rate them, keep notes and count how often you've cooked them.
- **Pantry.** Keep a list of what you usually have; it becomes one-tap suggestions and stays off grocery lists.
- **Meal planner.** Plan 1–7 days of breakfast, lunch, dinner and snacks that reuse ingredients, with batch-prep tips and one combined grocery list grouped by aisle. Tick items off as you shop or copy what's left.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

1. Create a Supabase project and run `supabase/migrations/0001_init.sql` in the SQL editor.
2. In Supabase **Authentication → URL Configuration**, add `http://localhost:3000/auth/callback` (and your deployed URL's `/auth/callback`) to Redirect URLs.
3. Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey). It is only used on the server.

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → Project Settings → API keys |
| `GEMINI_API_KEY` | Google AI Studio |
| `GEMINI_MODEL` | Optional. Defaults to `gemini-3.5-flash`, falling back to `gemini-3.1-flash-lite` when busy |

## Project structure

```
src/
  app/
    page.tsx                 Landing page
    login/                   Email + Google sign-in
    (app)/cook/              Ingredients, photo scan, ideas, full recipe
    (app)/recipes/           Saved recipes and a recipe page
    (app)/pantry/            Pantry manager
    (app)/planner/           Meal planner and grocery list
    (app)/settings/          Diet, cuisines, spice, servings, never-use list
    api/scan, ideas, recipe, plan   Gemini calls (server only)
  components/                Recipe view, cook mode, shell
  hooks/                     Kitchen timers, read-aloud
  lib/                       Gemini client, prompts, zod schemas, Supabase clients
  proxy.ts                   Session refresh and route protection
supabase/migrations/         Database schema
```

## Previous version

The original React + Vite + Hugging Face version is on the [`legacy-v1`](../../tree/legacy-v1) branch.
