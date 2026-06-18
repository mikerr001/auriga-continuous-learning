import { Router } from "express";
import { db } from "@workspace/db";
import { dataRequestsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListDataRequestsQueryParams,
  CreateDataRequestBody,
  GetDataRequestParams,
  UpdateDataRequestParams,
  UpdateDataRequestBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/data-requests", async (req, res) => {
  const query = ListDataRequestsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  let rows = await db.select().from(dataRequestsTable).orderBy(dataRequestsTable.createdAt);
  if (query.data.type) {
    rows = rows.filter((r) => r.type === query.data.type);
  }
  if (query.data.status) {
    rows = rows.filter((r) => r.status === query.data.status);
  }
  res.json(rows.map(toApi));
});

router.post("/data-requests", async (req, res) => {
  const body = CreateDataRequestBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(dataRequestsTable).values({
    title: body.data.title,
    type: body.data.type,
    status: body.data.status ?? "pending",
    rationale: body.data.rationale,
    details: body.data.details ?? null,
    requestedVolume: body.data.requestedVolume ?? null,
    linkedFailureId: body.data.linkedFailureId ?? null,
  }).returning();
  res.status(201).json(toApi(row));
});

router.get("/data-requests/:id", async (req, res) => {
  const params = GetDataRequestParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(dataRequestsTable).where(eq(dataRequestsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.patch("/data-requests/:id", async (req, res) => {
  const params = UpdateDataRequestParams.safeParse(req.params);
  const body = UpdateDataRequestBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (body.data.title !== undefined) updates.title = body.data.title;
  if (body.data.status !== undefined) updates.status = body.data.status;
  if (body.data.rationale !== undefined) updates.rationale = body.data.rationale;
  if (body.data.details !== undefined) updates.details = body.data.details;
  const [row] = await db.update(dataRequestsTable).set(updates).where(eq(dataRequestsTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

function toApi(r: typeof dataRequestsTable.$inferSelect) {
  return {
    id: r.id,
    title: r.title,
    type: r.type,
    status: r.status,
    rationale: r.rationale,
    details: r.details,
    requestedVolume: r.requestedVolume,
    linkedFailureId: r.linkedFailureId,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export default router;
