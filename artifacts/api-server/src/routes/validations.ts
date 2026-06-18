import { Router } from "express";
import { db } from "@workspace/db";
import { validationsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListValidationsQueryParams,
  CreateValidationBody,
  GetValidationParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/validations", async (req, res) => {
  const query = ListValidationsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  let rows = await db.select().from(validationsTable).orderBy(validationsTable.createdAt);
  if (query.data.result) {
    rows = rows.filter((r) => r.result === query.data.result);
  }
  res.json(rows.map(toApi));
});

router.post("/validations", async (req, res) => {
  const body = CreateValidationBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(validationsTable).values({
    title: body.data.title,
    modelVersion: body.data.modelVersion,
    result: body.data.result,
    accuracyScore: body.data.accuracyScore ?? null,
    precisionScore: body.data.precisionScore ?? null,
    recallScore: body.data.recallScore ?? null,
    f1Score: body.data.f1Score ?? null,
    notes: body.data.notes ?? null,
    reportUrl: body.data.reportUrl ?? null,
  }).returning();
  res.status(201).json(toApi(row));
});

router.get("/validations/:id", async (req, res) => {
  const params = GetValidationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(validationsTable).where(eq(validationsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

function toApi(r: typeof validationsTable.$inferSelect) {
  return {
    id: r.id,
    title: r.title,
    modelVersion: r.modelVersion,
    result: r.result,
    accuracyScore: r.accuracyScore,
    precisionScore: r.precisionScore,
    recallScore: r.recallScore,
    f1Score: r.f1Score,
    notes: r.notes,
    reportUrl: r.reportUrl,
    createdAt: r.createdAt.toISOString(),
  };
}

export default router;
