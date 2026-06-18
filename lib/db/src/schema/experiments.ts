import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const experimentsTable = pgTable("experiments", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  hypothesis: text("hypothesis").notNull(),
  stage: text("stage").notNull().default("hypothesis"),
  description: text("description"),
  methodology: text("methodology"),
  results: text("results"),
  conclusion: text("conclusion"),
  linkedImprovementId: integer("linked_improvement_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertExperimentSchema = createInsertSchema(experimentsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertExperiment = z.infer<typeof insertExperimentSchema>;
export type Experiment = typeof experimentsTable.$inferSelect;
