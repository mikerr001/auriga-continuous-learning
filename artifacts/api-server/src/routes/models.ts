import { Router } from "express";
import { db } from "@workspace/db";
import { modelsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  CreateModelVersionBody,
  GetModelVersionParams,
  UpdateModelVersionParams,
  UpdateModelVersionBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/models", async (_req, res) => {
  const rows = await db.select().from(modelsTable).orderBy(modelsTable.releasedAt);
  res.json(rows.map(toApi));
});

router.post("/models", async (req, res) => {
  const body = CreateModelVersionBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(modelsTable).values({
    version: body.data.version,
    status: body.data.status ?? "training",
    accuracyScore: body.data.accuracyScore,
    latencyMs: body.data.latencyMs,
    safetyScore: body.data.safetyScore,
    batteryScore: body.data.batteryScore ?? null,
    notes: body.data.notes ?? null,
    releasedAt: new Date(body.data.releasedAt),
  }).returning();
  res.status(201).json(toApi(row));
});

router.get("/models/:id", async (req, res) => {
  const params = GetModelVersionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(modelsTable).where(eq(modelsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.patch("/models/:id", async (req, res) => {
  const params = UpdateModelVersionParams.safeParse(req.params);
  const body = UpdateModelVersionBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const updates: Record<string, unknown> = {};
  if (body.data.version !== undefined) updates.version = body.data.version;
  if (body.data.status !== undefined) updates.status = body.data.status;
  if (body.data.accuracyScore !== undefined) updates.accuracyScore = body.data.accuracyScore;
  if (body.data.latencyMs !== undefined) updates.latencyMs = body.data.latencyMs;
  if (body.data.safetyScore !== undefined) updates.safetyScore = body.data.safetyScore;
  if (body.data.batteryScore !== undefined) updates.batteryScore = body.data.batteryScore;
  if (body.data.notes !== undefined) updates.notes = body.data.notes;
  const [row] = await db.update(modelsTable).set(updates).where(eq(modelsTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

function toApi(r: typeof modelsTable.$inferSelect) {
  return {
    id: r.id,
    version: r.version,
    status: r.status,
    accuracyScore: r.accuracyScore,
    latencyMs: r.latencyMs,
    safetyScore: r.safetyScore,
    batteryScore: r.batteryScore,
    notes: r.notes,
    releasedAt: r.releasedAt.toISOString(),
    createdAt: r.createdAt.toISOString(),
  };
}

export default router;
