import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, withUser } from "@/lib/api";
import { generateJson } from "@/lib/gemini";
import { prefsBlock, SYSTEM_CHEF } from "@/lib/prompts";
import { ingredientsSchema, prefsSchema } from "@/lib/request";
import { recipeSchema } from "@/lib/schemas";

const bodySchema = z.object({
  dish: z.string().trim().min(2, "Name a dish.").max(120),
  description: z.string().max(400).optional(),
  ingredients: ingredientsSchema.default([]),
  prefs: prefsSchema,
});

/** Full recipe for a chosen idea, or for a dish named in a meal plan. */
export const POST = withUser(async (req) => {
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid request.");
  const { dish, description, ingredients, prefs } = parsed.data;

  const recipe = await generateJson({
    schema: recipeSchema,
    system: SYSTEM_CHEF,
    temperature: 0.6,
    thinking: "low",
    label: "recipe",
    prompt: `Write the full recipe for: "${dish}"${description ? ` (${description})` : ""}

${ingredients.length ? `The cook already has: ${ingredients.join(", ")}. Mark those ingredients have=true.` : "The cook hasn't listed ingredients; mark only basic staples have=true."}

${prefsBlock(prefs)}

Quantities are for ${prefs.servings} servings. Steps in order, one action each, with minutes for any step that involves waiting or cooking.`,
  });

  return NextResponse.json({ recipe: { ...recipe, servings: recipe.servings || prefs.servings } });
});
