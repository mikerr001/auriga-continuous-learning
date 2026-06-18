import { Router } from "express";
import { db } from "@workspace/db";
import { failuresTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListFailuresQueryParams,
  CreateFailureBody,
  GetFailureParams,
  UpdateFailureParams,
  UpdateFailureBody,
  DeleteFailureParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/failures", async (req, res) => {
  const query = ListFailuresQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  let rows = await db.select().from(failuresTable).orderBy(failuresTable.createdAt);
  if (query.data.type) {
    rows = rows.filter((r) => r.type === query.data.type);
  }
  if (query.data.status) {
    rows = rows.filter((r) => r.status === query.data.status);
  }
  res.json(rows.map(toApi));
});

router.post("/failures", async (req, res) => {
  const body = CreateFailureBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(failuresTable).values({
    type: body.data.type,
    title: body.data.title,
    description: body.data.description ?? null,
    severity: body.data.severity ?? "medium",
    status: body.data.status ?? "open",
    source: body.data.source ?? null,
    tags: body.data.tags ?? null,
  }).returning();
  res.status(201).json(toApi(row));
});

router.get("/failures/:id", async (req, res) => {
  const params = GetFailureParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(failuresTable).where(eq(failuresTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.patch("/failures/:id", async (req, res) => {
  const params = UpdateFailureParams.safeParse(req.params);
  const body = UpdateFailureBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (body.data.title !== undefined) updates.title = body.data.title;
  if (body.data.description !== undefined) updates.description = body.data.description;
  if (body.data.severity !== undefined) updates.severity = body.data.severity;
  if (body.data.status !== undefined) updates.status = body.data.status;
  if (body.data.source !== undefined) updates.source = body.data.source;
  if (body.data.tags !== undefined) updates.tags = body.data.tags;
  if (body.data.rootCause !== undefined) updates.rootCause = body.data.rootCause;
  if (body.data.resolution !== undefined) updates.resolution = body.data.resolution;
  const [row] = await db.update(failuresTable).set(updates).where(eq(failuresTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.delete("/failures/:id", async (req, res) => {
  const params = DeleteFailureParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(failuresTable).where(eq(failuresTable.id, params.data.id));
  res.status(204).end();
});

function toApi(r: typeof failuresTable.$inferSelect) {
  return {
    id: r.id,
    type: r.type,
    title: r.title,
    description: r.description,
    severity: r.severity,
    status: r.status,
    source: r.source,
    tags: r.tags,
    rootCause: r.rootCause,
    resolution: r.resolution,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export default router;
