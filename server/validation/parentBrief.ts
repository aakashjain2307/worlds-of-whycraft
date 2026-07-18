import { z } from "zod";

export const parentBriefSchema = z
  .object({
    concept: z.literal("comparing-fractions"),
    age: z.number().int().min(8).max(10),
    interest: z.enum(["dragons-and-magic", "space-explorers", "football-academy"]),
    currentStruggle: z
      .string()
      .trim()
      .min(8)
      .max(280)
      .refine(
        (value) => !/[<>]|javascript:|data:/iu.test(value),
        "Current struggle must be plain text",
      ),
    sessionMinutes: z.number().int().min(5).max(15),
  })
  .strict();

export type ValidatedParentBrief = z.infer<typeof parentBriefSchema>;
