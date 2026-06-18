import { Router } from "express";
import { db } from "@workspace/db";
import {
  failuresTable,
  researchDebtTable,
  improvementsTable,
  experimentsTable,
  knowledgeBaseTable,
  simulationsTable,
  observationsTable,
  modelsTable,
} from "@workspace/db";
import { eq, count, sql } from "drizzle-orm";

const router = Router();

router.get("/dashboard/summary", async (_req, res) => {
  const [totalFailures] = await db.select({ count: count() }).from(failuresTable);
  const [openFailures] = await db.select({ count: count() }).from(failuresTable).where(eq(failuresTable.status, "open"));
  const [openDebt] = await db.select({ count: count() }).from(researchDebtTable).where(eq(researchDebtTable.status, "open"));
  const [criticalDebt] = await db.select({ count: count() }).from(researchDebtTable).where(eq(researchDebtTable.priority, "critical"));
  const [pendingImprovements] = await db.select({ count: count() }).from(improvementsTable).where(eq(improvementsTable.status, "candidate"));
  const allExperiments = await db.select().from(experimentsTable);
  const activeExperiments = allExperiments.filter((e) => e.stage === "experiment" || e.stage === "validation").length;
  const [pendingSims] = await db.select({ count: count() }).from(simulationsTable).where(eq(simulationsTable.status, "pending"));
  const [kbCount] = await db.select({ count: count() }).from(knowledgeBaseTable);
  const recentObs = await db.select().from(observationsTable).orderBy(observationsTable.createdAt);
  const last24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const recentObservations = recentObs.filter((o) => o.createdAt > last24h).length;

  res.json({
    totalFailures: totalFailures.count,
    openFailures: openFailures.count,
    openResearchDebt: openDebt.count,
    criticalDebt: criticalDebt.count,
    pendingImprovements: pendingImprovements.count,
    activeExperiments,
    pendingSimulations: pendingSims.count,
    totalKnowledgeEntries: kbCount.count,
    recentObservations,
  });
});

router.get("/dashboard/failure-breakdown", async (_req, res) => {
  const rows = await db.select().from(failuresTable);
  const types = ["false_positive", "false_negative", "hazard", "distance", "guidance", "memory"];
  const breakdown = types.map((type) => ({
    type,
    count: rows.filter((r) => r.type === type).length,
  }));
  res.json(breakdown);
});

router.get("/dashboard/improvement-priorities", async (_req, res) => {
  const rows = await db.select().from(improvementsTable).orderBy(improvementsTable.priorityScore);
  const sorted = rows
    .map((r) => ({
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
    }))
    .sort((a, b) => b.priorityScore - a.priorityScore)
    .slice(0, 10);
  res.json(sorted);
});

router.get("/dashboard/model-evolution", async (_req, res) => {
  const rows = await db.select().from(modelsTable).orderBy(modelsTable.releasedAt);
  res.json(
    rows.map((r) => ({
      id: r.id,
      version: r.version,
      releasedAt: r.releasedAt.toISOString(),
      accuracyScore: r.accuracyScore,
      latencyMs: r.latencyMs,
      safetyScore: r.safetyScore,
      batteryScore: r.batteryScore,
    })),
  );
});

router.get("/dashboard/debt-breakdown", async (_req, res) => {
  const rows = await db.select().from(researchDebtTable);
  res.json({
    open: rows.filter((r) => r.status === "open").length,
    in_progress: rows.filter((r) => r.status === "in_progress").length,
    closed: rows.filter((r) => r.status === "closed").length,
    critical: rows.filter((r) => r.priority === "critical").length,
    high: rows.filter((r) => r.priority === "high").length,
    medium: rows.filter((r) => r.priority === "medium").length,
    low: rows.filter((r) => r.priority === "low").length,
  });
});

export default router;
