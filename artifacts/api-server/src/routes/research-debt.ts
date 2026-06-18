import { Router } from "express";
import { db } from "@workspace/db";
import { researchDebtTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListResearchDebtQueryParams,
  CreateResearchDebtBody,
  GetResearchDebtParams,
  UpdateResearchDebtParams,
  UpdateResearchDebtBody,
  DeleteResearchDebtParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/research-debt", async (req, res) => {
  const query = ListResearchDebtQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  let rows = await db.select().from(researchDebtTable).orderBy(researchDebtTable.createdAt);
  if (query.data.status) {
    rows = rows.filter((r) => r.status === query.data.status);
  }
  if (query.data.priority) {
    rows = rows.filter((r) => r.priority === query.data.priority);
  }
  res.json(rows.map(toApi));
});

router.post("/research-debt", async (req, res) => {
  const body = CreateResearchDebtBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(researchDebtTable).values({
    title: body.data.title,
    description: body.data.description ?? null,
    status: body.data.status ?? "open",
    priority: body.data.priority,
    area: body.data.area ?? null,
    recommendation: body.data.recommendation ?? null,
    linkedFailureId: body.data.linkedFailureId ?? null,
  }).returning();
  res.status(201).json(toApi(row));
});

router.get("/research-debt/:id", async (req, res) => {
  const params = GetResearchDebtParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(researchDebtTable).where(eq(researchDebtTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.patch("/research-debt/:id", async (req, res) => {
  const params = UpdateResearchDebtParams.safeParse(req.params);
  const body = UpdateResearchDebtBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (body.data.title !== undefined) updates.title = body.data.title;
  if (body.data.description !== undefined) updates.description = body.data.description;
  if (body.data.status !== undefined) updates.status = body.data.status;
  if (body.data.priority !== undefined) updates.priority = body.data.priority;
  if (body.data.area !== undefined) updates.area = body.data.area;
  if (body.data.recommendation !== undefined) updates.recommendation = body.data.recommendation;
  const [row] = await db.update(researchDebtTable).set(updates).where(eq(researchDebtTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.delete("/research-debt/:id", async (req, res) => {
  const params = DeleteResearchDebtParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(researchDebtTable).where(eq(researchDebtTable.id, params.data.id));
  res.status(204).end();
});

function toApi(r: typeof researchDebtTable.$inferSelect) {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    status: r.status,
    priority: r.priority,
    area: r.area,
    recommendation: r.recommendation,
    linkedFailureId: r.linkedFailureId,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export default router;
