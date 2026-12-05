import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, withUser } from "@/lib/api";
import { generateJson } from "@/lib/gemini";
import { prefsBlock, SYSTEM_CHEF } from "@/lib/prompts";
import { prefsSchema } from "@/lib/request";
import { MEALS, planSchema, type GroceryState } from "@/lib/schemas";

const bodySchema = z.object({
  days: z.number().int().min(1).max(7),
  meals: z.array(z.enum(MEALS)).min(1, "Pick at least one meal a day."),
  goal: z.string().max(200).optional(),
  use_pantry: z.boolean().default(true),
  prefs: prefsSchema,
});

/** Builds a meal plan plus one combined grocery list, minus what's in the pantry, and saves it. */
export const POST = withUser(async (req, _ctx, { supabase, user }) => {
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Check the planner settings.");
  const { days, meals, goal, use_pantry, prefs } = parsed.data;

  let pantry: string[] = [];
  if (use_pantry) {
    const { data } = await supabase.from("pantry_items").select("name").limit(200);
    pantry = (data ?? []).map((p) => p.name);
  }

  const plan = await generateJson({
    schema: planSchema,
    system: SYSTEM_CHEF,
    temperature: 0.8,
    thinking: "low",
    label: "plan",
    prompt: `Plan ${days} day${days > 1 ? "s" : ""} of home cooking with these meals each day: ${meals.join(", ")}.

${prefsBlock(prefs)}
${goal ? `Goal from the cook: ${goal}` : ""}
${pantry.length ? `Already in the pantry (leave these off the grocery list unless a large amount is needed): ${pantry.join(", ")}` : ""}

Rules:
- Vary dishes across days; reuse ingredients smartly so little is wasted (e.g. tonight's extra rice becomes tomorrow's lemon rice).
- Weekday dinners under 40 minutes unless the cook's time limit says otherwise.
- The grocery list combines every ingredient across the whole plan, grouped by aisle, with total quantities for ${prefs.servings} servings per meal. Skip basic staples (salt, oil, water, sugar, basic spices).`,
  });

  const grocery: GroceryState = plan.grocery.map((g) => ({
    aisle: g.aisle,
    items: g.items.map((i) => ({ ...i, done: false })),
  }));

  const { data, error } = await supabase
    .from("meal_plans")
    .insert({ user_id: user.id, title: plan.title, plan, grocery })
    .select("id")
    .single();
  if (error) throw error;

  return NextResponse.json({ id: data.id });
});
