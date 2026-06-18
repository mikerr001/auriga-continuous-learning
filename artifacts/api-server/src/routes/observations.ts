import { Router } from "express";
import { db } from "@workspace/db";
import { observationsTable } from "@workspace/db";
import {
  ListObservationsQueryParams,
  CreateObservationBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/observations", async (req, res) => {
  const query = ListObservationsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  let rows = await db.select().from(observationsTable).orderBy(observationsTable.createdAt);
  if (query.data.source) {
    rows = rows.filter((r) => r.source === query.data.source);
  }
  if (query.data.severity) {
    rows = rows.filter((r) => r.severity === query.data.severity);
  }
  res.json(rows.map(toApi).reverse());
});

router.post("/observations", async (req, res) => {
  const body = CreateObservationBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(observationsTable).values({
    source: body.data.source,
    severity: body.data.severity,
    title: body.data.title,
    body: body.data.body ?? null,
    tags: body.data.tags ?? null,
  }).returning();
  res.status(201).json(toApi(row));
});

function toApi(r: typeof observationsTable.$inferSelect) {
  return {
    id: r.id,
    source: r.source,
    severity: r.severity,
    title: r.title,
    body: r.body,
    tags: r.tags,
    createdAt: r.createdAt.toISOString(),
  };
}

export default router;
