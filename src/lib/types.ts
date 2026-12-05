import type { GroceryState, Plan, Recipe } from "./schemas";

export interface ProfileRow {
  id: string;
  full_name: string | null;
  diet: string;
  cuisines: string[];
  spice_level: "mild" | "medium" | "hot";
  servings: number;
  avoid: string[];
}

export interface PantryRow {
  id: string;
  name: string;
  category: string;
  created_at: string;
}

export interface RecipeRow {
  id: string;
  title: string;
  cuisine: string | null;
  diet: string | null;
  total_minutes: number | null;
  data: Recipe;
  rating: number | null;
  notes: string | null;
  cooked_count: number;
  created_at: string;
}

export interface PlanRow {
  id: string;
  title: string;
  plan: Plan;
  grocery: GroceryState;
  created_at: string;
}

export const DEFAULT_PROFILE: Omit<ProfileRow, "id"> = {
  full_name: null,
  diet: "any",
  cuisines: [],
  spice_level: "medium",
  servings: 2,
  avoid: [],
};
