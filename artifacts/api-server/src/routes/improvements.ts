import { Router } from "express";
import { db } from "@workspace/db";
import { improvementsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import {
  ListImprovementsQueryParams,
  CreateImprovementBody,
  GetImprovementParams,
  UpdateImprovementParams,
  UpdateImprovementBody,
  DeleteImprovementParams,
} from "@workspace/api-zod";

const router = Router();

function calcPriority(impact: number, urgency: number, risk: number) {
  return Math.round(((impact + urgency - risk) / 3) * 100) / 100;
}

router.get("/improvements", async (req, res) => {
  const query = ListImprovementsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  let rows = await db.select().from(improvementsTable).orderBy(improvementsTable.priorityScore);
  if (query.data.status) {
    rows = rows.filter((r) => r.status === query.data.status);
  }
  res.json(rows.map(toApi).sort((a, b) => b.priorityScore - a.priorityScore));
});

router.post("/improvements", async (req, res) => {
  const body = CreateImprovementBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const priority = calcPriority(body.data.impactScore, body.data.urgencyScore, body.data.riskScore);
  const [row] = await db.insert(improvementsTable).values({
    title: body.data.title,
    description: body.data.description ?? null,
    status: body.data.status ?? "candidate",
    impactScore: body.data.impactScore,
    riskScore: body.data.riskScore,
    costScore: body.data.costScore,
    complexityScore: body.data.complexityScore,
    urgencyScore: body.data.urgencyScore,
    priorityScore: priority,
    rationale: body.data.rationale ?? null,
    linkedFailureId: body.data.linkedFailureId ?? null,
    linkedDebtId: body.data.linkedDebtId ?? null,
  }).returning();
  res.status(201).json(toApi(row));
});

router.get("/improvements/:id", async (req, res) => {
  const params = GetImprovementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(improvementsTable).where(eq(improvementsTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.patch("/improvements/:id", async (req, res) => {
  const params = UpdateImprovementParams.safeParse(req.params);
  const body = UpdateImprovementBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const [existing] = await db.select().from(improvementsTable).where(eq(improvementsTable.id, params.data.id));
  if (!existing) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  const impact = body.data.impactScore ?? existing.impactScore ?? 5;
  const urgency = body.data.urgencyScore ?? existing.urgencyScore ?? 5;
  const risk = body.data.riskScore ?? existing.riskScore ?? 5;
  const updates: Record<string, unknown> = {
    updatedAt: new Date(),
    priorityScore: calcPriority(impact, urgency, risk),
  };
  if (body.data.title !== undefined) updates.title = body.data.title;
  if (body.data.description !== undefined) updates.description = body.data.description;
  if (body.data.status !== undefined) updates.status = body.data.status;
  if (body.data.impactScore !== undefined) updates.impactScore = body.data.impactScore;
  if (body.data.riskScore !== undefined) updates.riskScore = body.data.riskScore;
  if (body.data.costScore !== undefined) updates.costScore = body.data.costScore;
  if (body.data.complexityScore !== undefined) updates.complexityScore = body.data.complexityScore;
  if (body.data.urgencyScore !== undefined) updates.urgencyScore = body.data.urgencyScore;
  if (body.data.rationale !== undefined) updates.rationale = body.data.rationale;
  const [row] = await db.update(improvementsTable).set(updates).where(eq(improvementsTable.id, params.data.id)).returning();
  res.json(toApi(row));
});

router.delete("/improvements/:id", async (req, res) => {
  const params = DeleteImprovementParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(improvementsTable).where(eq(improvementsTable.id, params.data.id));
  res.status(204).end();
});

function toApi(r: typeof improvementsTable.$inferSelect) {
  return {
    id: r.id,
    title: r.title,
    description: r.description,
    status: r.status,
    impactScore: r.impactScore ?? 5,
    riskScore: r.riskScore ?? 5,
    costScore: r.costScore ?? 5,
    complexityScore: r.complexityScore ?? 5,
    urgencyScore: r.urgencyScore ?? 5,
    priorityScore: r.priorityScore ?? 5,
    rationale: r.rationale,
    linkedFailureId: r.linkedFailureId,
    linkedDebtId: r.linkedDebtId,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export default router;
