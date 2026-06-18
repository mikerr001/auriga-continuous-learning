import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const validationsTable = pgTable("validations", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  modelVersion: text("model_version").notNull(),
  result: text("result").notNull(),
  accuracyScore: real("accuracy_score"),
  precisionScore: real("precision_score"),
  recallScore: real("recall_score"),
  f1Score: real("f1_score"),
  notes: text("notes"),
  reportUrl: text("report_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertValidationSchema = createInsertSchema(validationsTable).omit({ id: true, createdAt: true });
export type InsertValidation = z.infer<typeof insertValidationSchema>;
export type Validation = typeof validationsTable.$inferSelect;
