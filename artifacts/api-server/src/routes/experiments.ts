import { Router } from "express";
import { db } from "@workspace/db";
import { experimentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListExperimentsQueryParams,
  CreateExperimentBody,
  GetExperimentParams,
  UpdateExperimentParams,
  UpdateExperimentBody,
  DeleteExperimentParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/experiments", async (req, res) => {
  const query = ListExperimentsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  let rows = await db.select().from(experimentsTable).orderBy(experimentsTable.createdAt);
  if (query.data.stage) {
    rows = rows.filter((r) => r.stage === query.data.stage);
  }
  res.json(rows.map(toApi));
});

router.post("/experiments", async (req, res) => {
  const body = CreateExperimentBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(experimentsTable).values({
    title: body.data.title,
    hypothesis: body.data.hypothesis,
    stage: body.data.stage ?? "hypothesis",
    description: body.data.description ?? null,
    methodology: body.data.methodology ?? null,
    linkedImprovementId: body.data.linkedImprovementId ?? null,
  }).returning();
  res.status(201).json(toApi(row));
});

router.get("/experiments/:id", async (req, res) => {
  const params = GetExperimentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(experimentsTable).where(eq(experimentsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.patch("/experiments/:id", async (req, res) => {
  const params = UpdateExperimentParams.safeParse(req.params);
  const body = UpdateExperimentBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (body.data.title !== undefined) updates.title = body.data.title;
  if (body.data.hypothesis !== undefined) updates.hypothesis = body.data.hypothesis;
  if (body.data.stage !== undefined) updates.stage = body.data.stage;
  if (body.data.description !== undefined) updates.description = body.data.description;
  if (body.data.methodology !== undefined) updates.methodology = body.data.methodology;
  if (body.data.results !== undefined) updates.results = body.data.results;
  if (body.data.conclusion !== undefined) updates.conclusion = body.data.conclusion;
  const [row] = await db.update(experimentsTable).set(updates).where(eq(experimentsTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.delete("/experiments/:id", async (req, res) => {
  const params = DeleteExperimentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(experimentsTable).where(eq(experimentsTable.id, params.data.id));
  res.status(204).end();
});

function toApi(r: typeof experimentsTable.$inferSelect) {
  return {
    id: r.id,
    title: r.title,
    hypothesis: r.hypothesis,
    stage: r.stage,
    description: r.description,
    methodology: r.methodology,
    results: r.results,
    conclusion: r.conclusion,
    linkedImprovementId: r.linkedImprovementId,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export default router;
