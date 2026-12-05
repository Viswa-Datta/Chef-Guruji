import { z } from "zod";

export const DIETS = [
  { value: "any", label: "Anything" },
  { value: "vegetarian", label: "Vegetarian" },
  { value: "eggetarian", label: "Eggetarian" },
  { value: "vegan", label: "Vegan" },
  { value: "jain", label: "Jain" },
  { value: "non_vegetarian", label: "Non-veg" },
  { value: "gluten_free", label: "Gluten-free" },
  { value: "high_protein", label: "High protein" },
] as const;
export type Diet = (typeof DIETS)[number]["value"];

export const CUISINES = [
  "Any",
  "North Indian",
  "South Indian",
  "Indo-Chinese",
  "Italian",
  "Mexican",
  "Thai",
  "Mediterranean",
  "American",
] as const;

export const SPICE_LEVELS = ["mild", "medium", "hot"] as const;
export type SpiceLevel = (typeof SPICE_LEVELS)[number];

export const CATEGORIES = ["vegetables", "fruits", "dairy", "protein", "grains", "spices", "sauces", "other"] as const;
export type Category = (typeof CATEGORIES)[number];

/* ---------- Fridge photo scan ---------- */
export const scanSchema = z.object({
  ingredients: z
    .array(z.object({ name: z.string().describe("Common name, lowercase, singular, e.g. 'tomato', 'paneer'"), category: z.enum(CATEGORIES) }))
    .describe("Every food ingredient you can clearly identify. No guesses about closed opaque containers."),
  note: z.string().describe("One short sentence about what was hard to see, or empty"),
});

/* ---------- Recipe ideas ---------- */
export const ideasSchema = z.object({
  ideas: z
    .array(
      z.object({
        title: z.string(),
        description: z.string().describe("One appetising sentence"),
        cuisine: z.string(),
        total_minutes: z.number().int().min(5).max(240),
        difficulty: z.enum(["easy", "medium", "hard"]),
        uses: z.array(z.string()).describe("Which of the cook's ingredients it uses"),
        extra_needed: z.array(z.string()).describe("Ingredients the cook would need to buy, beyond basic staples. Keep short."),
      }),
    )
    .describe("Exactly 3 different dishes"),
});
export type RecipeIdea = z.infer<typeof ideasSchema>["ideas"][number];

/* ---------- Full recipe ---------- */
export const recipeSchema = z.object({
  title: z.string(),
  description: z.string().describe("Two sentences: what it is and why it works"),
  cuisine: z.string(),
  diet_tags: z.array(z.string()).describe("e.g. vegetarian, vegan, jain, gluten-free, high-protein"),
  servings: z.number().int().min(1).max(12),
  prep_minutes: z.number().int().min(0),
  cook_minutes: z.number().int().min(0),
  difficulty: z.enum(["easy", "medium", "hard"]),
  ingredients: z.array(
    z.object({
      name: z.string(),
      quantity: z.number().describe("Numeric amount for the stated servings; 0 for 'to taste'"),
      unit: z.string().describe("g, ml, tsp, tbsp, cup, piece, pinch, or empty"),
      note: z.string().describe("e.g. 'finely chopped', or empty"),
      have: z.boolean().describe("True if the cook said they have it"),
    }),
  ),
  steps: z.array(
    z.object({
      instruction: z.string().describe("One clear action, 1-3 sentences"),
      minutes: z.number().int().min(0).describe("Waiting/cooking time for this step if any, else 0"),
      tip: z.string().describe("Optional chef tip for this step, or empty"),
    }),
  ),
  tips: z.array(z.string()).describe("2-4 tips from Chef Guruji"),
  substitutions: z.array(z.object({ ingredient: z.string(), swap: z.string() })),
  nutrition: z.object({
    calories: z.number().int(),
    protein_g: z.number().int(),
    carbs_g: z.number().int(),
    fat_g: z.number().int(),
  }).describe("Rough estimate per serving"),
});
export type Recipe = z.infer<typeof recipeSchema>;

/* ---------- Meal plan ---------- */
export const MEALS = ["breakfast", "lunch", "dinner", "snack"] as const;
export type Meal = (typeof MEALS)[number];

export const planSchema = z.object({
  title: z.string().describe("Short name for the plan, e.g. 'High-protein veg week'"),
  days: z.array(
    z.object({
      day: z.string().describe("Day 1, Day 2, ..."),
      meals: z.array(
        z.object({
          meal: z.enum(MEALS),
          title: z.string(),
          description: z.string().describe("One sentence"),
          minutes: z.number().int(),
          key_ingredients: z.array(z.string()),
        }),
      ),
    }),
  ),
  grocery: z.array(
    z.object({
      aisle: z.string().describe("Produce, Dairy, Grains & pulses, Spices, Protein, Bakery, Other"),
      items: z.array(z.object({ name: z.string(), quantity: z.string().describe("Total for the whole plan, e.g. '1 kg', '6 pieces'") })),
    }),
  ),
  prep_tips: z.array(z.string()).describe("2-4 batch-prep tips to save time across the week"),
});
export type Plan = z.infer<typeof planSchema>;
export type GroceryState = { aisle: string; items: { name: string; quantity: string; done: boolean }[] }[];
