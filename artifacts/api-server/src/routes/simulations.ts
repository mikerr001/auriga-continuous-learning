import { Router } from "express";
import { db } from "@workspace/db";
import { simulationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListSimulationsQueryParams,
  CreateSimulationBody,
  GetSimulationParams,
  UpdateSimulationParams,
  UpdateSimulationBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/simulations", async (req, res) => {
  const query = ListSimulationsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  let rows = await db.select().from(simulationsTable).orderBy(simulationsTable.createdAt);
  if (query.data.type) {
    rows = rows.filter((r) => r.type === query.data.type);
  }
  if (query.data.status) {
    rows = rows.filter((r) => r.status === query.data.status);
  }
  res.json(rows.map(toApi));
});

router.post("/simulations", async (req, res) => {
  const body = CreateSimulationBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(simulationsTable).values({
    title: body.data.title,
    type: body.data.type,
    status: body.data.status ?? "pending",
    description: body.data.description ?? null,
    targetWeakness: body.data.targetWeakness ?? null,
    linkedFailureId: body.data.linkedFailureId ?? null,
  }).returning();
  res.status(201).json(toApi(row));
});

router.get("/simulations/:id", async (req, res) => {
  const params = GetSimulationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(simulationsTable).where(eq(simulationsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.patch("/simulations/:id", async (req, res) => {
  const params = UpdateSimulationParams.safeParse(req.params);
  const body = UpdateSimulationBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (body.data.title !== undefined) updates.title = body.data.title;
  if (body.data.status !== undefined) updates.status = body.data.status;
  if (body.data.description !== undefined) updates.description = body.data.description;
  if (body.data.passRate !== undefined) updates.passRate = body.data.passRate;
  if (body.data.notes !== undefined) updates.notes = body.data.notes;
  const [row] = await db.update(simulationsTable).set(updates).where(eq(simulationsTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

function toApi(r: typeof simulationsTable.$inferSelect) {
  return {
    id: r.id,
    title: r.title,
    type: r.type,
    status: r.status,
    description: r.description,
    targetWeakness: r.targetWeakness,
    passRate: r.passRate,
    notes: r.notes,
    linkedFailureId: r.linkedFailureId,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export default router;
