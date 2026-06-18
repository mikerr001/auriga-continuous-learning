import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const failuresTable = pgTable("failures", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  severity: text("severity").notNull().default("medium"),
  status: text("status").notNull().default("open"),
  source: text("source"),
  tags: text("tags"),
  rootCause: text("root_cause"),
  resolution: text("resolution"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertFailureSchema = createInsertSchema(failuresTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertFailure = z.infer<typeof insertFailureSchema>;
export type Failure = typeof failuresTable.$inferSelect;
