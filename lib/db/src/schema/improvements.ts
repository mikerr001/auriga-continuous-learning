import { pgTable, serial, text, real, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const improvementsTable = pgTable("improvements", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("candidate"),
  impactScore: real("impact_score").notNull().default(5),
  riskScore: real("risk_score").notNull().default(5),
  costScore: real("cost_score").notNull().default(5),
  complexityScore: real("complexity_score").notNull().default(5),
  urgencyScore: real("urgency_score").notNull().default(5),
  priorityScore: real("priority_score").notNull().default(5),
  rationale: text("rationale"),
  linkedFailureId: integer("linked_failure_id"),
  linkedDebtId: integer("linked_debt_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertImprovementSchema = createInsertSchema(improvementsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertImprovement = z.infer<typeof insertImprovementSchema>;
export type Improvement = typeof improvementsTable.$inferSelect;
