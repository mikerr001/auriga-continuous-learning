import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const dataRequestsTable = pgTable("data_requests", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  type: text("type").notNull(),
  status: text("status").notNull().default("pending"),
  rationale: text("rationale").notNull(),
  details: text("details"),
  requestedVolume: text("requested_volume"),
  linkedFailureId: integer("linked_failure_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertDataRequestSchema = createInsertSchema(dataRequestsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertDataRequest = z.infer<typeof insertDataRequestSchema>;
export type DataRequest = typeof dataRequestsTable.$inferSelect;
