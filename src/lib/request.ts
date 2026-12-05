import { z } from "zod";

export const prefsSchema = z.object({
  diet: z.string().max(40).default("any"),
  cuisine: z.string().max(40).optional(),
  max_minutes: z.number().int().min(5).max(240).optional(),
  servings: z.number().int().min(1).max(12).default(2),
  spice_level: z.enum(["mild", "medium", "hot"]).default("medium"),
  avoid: z.array(z.string().max(60)).max(30).default([]),
});

export const ingredientsSchema = z.array(z.string().trim().min(1).max(60)).max(60);
