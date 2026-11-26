import { z } from "zod";
import { scenarioSchema } from "./scenario";

export const savedRunSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1),
  schemaVersion: z.literal(1),
  scenario: scenarioSchema,
  result: z.unknown().optional(),
  notes: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string()
}).strict();

export type SavedRun = z.infer<typeof savedRunSchema>;

export const createRunRequestSchema = z.object({
  name: z.string().min(1),
  schemaVersion: z.literal(1),
  scenario: scenarioSchema,
  result: z.unknown().optional(),
  notes: z.string().optional()
}).strict();

export type CreateRunRequest = z.infer<typeof createRunRequestSchema>;

export const updateRunRequestSchema = z.object({
  name: z.string().min(1).optional(),
  scenario: scenarioSchema.optional(),
  result: z.unknown().optional(),
  notes: z.string().optional()
}).strict();
