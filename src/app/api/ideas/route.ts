import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, withUser } from "@/lib/api";
import { generateJson } from "@/lib/gemini";
import { prefsBlock, SYSTEM_CHEF } from "@/lib/prompts";
import { ingredientsSchema, prefsSchema } from "@/lib/request";
import { ideasSchema } from "@/lib/schemas";

const bodySchema = z.object({ ingredients: ingredientsSchema.min(1, "Add at least one ingredient."), prefs: prefsSchema });

/** Three short recipe ideas, so the cook can choose before a full recipe is written. */
export const POST = withUser(async (req) => {
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Check your ingredients and try again.");
  const { ingredients, prefs } = parsed.data;

  const result = await generateJson({
    schema: ideasSchema,
    system: SYSTEM_CHEF,
    temperature: 0.9,
    thinking: "minimal",
    label: "ideas",
    prompt: `The cook has: ${ingredients.join(", ")}

${prefsBlock(prefs)}

Suggest exactly 3 different dishes they can make mostly with these ingredients. Make them genuinely different (e.g. one quick, one comforting, one a little special). Respect the diet and avoid list strictly.`,
  });

  return NextResponse.json({ ideas: result.ideas.slice(0, 3) });
});
