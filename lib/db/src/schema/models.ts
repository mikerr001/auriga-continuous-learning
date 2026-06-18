import { pgTable, serial, text, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const modelsTable = pgTable("models", {
  id: serial("id").primaryKey(),
  version: text("version").notNull(),
  status: text("status").notNull().default("training"),
  accuracyScore: real("accuracy_score").notNull(),
  latencyMs: real("latency_ms").notNull(),
  safetyScore: real("safety_score").notNull(),
  batteryScore: real("battery_score"),
  notes: text("notes"),
  releasedAt: timestamp("released_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertModelSchema = createInsertSchema(modelsTable).omit({ id: true, createdAt: true });
export type InsertModel = z.infer<typeof insertModelSchema>;
export type Model = typeof modelsTable.$inferSelect;
