import { Router } from "express";
import { db } from "@workspace/db";
import { knowledgeBaseTable } from "@workspace/db";
import { eq, ilike, or } from "drizzle-orm";
import {
  ListKnowledgeEntriesQueryParams,
  CreateKnowledgeEntryBody,
  GetKnowledgeEntryParams,
  UpdateKnowledgeEntryParams,
  UpdateKnowledgeEntryBody,
  DeleteKnowledgeEntryParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/knowledge-base", async (req, res) => {
  const query = ListKnowledgeEntriesQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: "Invalid query parameters" });
    return;
  }
  let rows = await db.select().from(knowledgeBaseTable).orderBy(knowledgeBaseTable.createdAt);
  if (query.data.category) {
    rows = rows.filter((r) => r.category === query.data.category);
  }
  if (query.data.search) {
    const s = query.data.search.toLowerCase();
    rows = rows.filter(
      (r) =>
        r.title.toLowerCase().includes(s) ||
        r.content.toLowerCase().includes(s) ||
        (r.tags ?? "").toLowerCase().includes(s),
    );
  }
  res.json(rows.map(toApi));
});

router.post("/knowledge-base", async (req, res) => {
  const body = CreateKnowledgeEntryBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const [row] = await db.insert(knowledgeBaseTable).values({
    title: body.data.title,
    category: body.data.category,
    content: body.data.content,
    tags: body.data.tags ?? null,
    author: body.data.author ?? null,
  }).returning();
  res.status(201).json(toApi(row));
});

router.get("/knowledge-base/:id", async (req, res) => {
  const params = GetKnowledgeEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [row] = await db.select().from(knowledgeBaseTable).where(eq(knowledgeBaseTable.id, params.data.id));
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.patch("/knowledge-base/:id", async (req, res) => {
  const params = UpdateKnowledgeEntryParams.safeParse(req.params);
  const body = UpdateKnowledgeEntryBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const updates: Record<string, unknown> = { updatedAt: new Date() };
  if (body.data.title !== undefined) updates.title = body.data.title;
  if (body.data.category !== undefined) updates.category = body.data.category;
  if (body.data.content !== undefined) updates.content = body.data.content;
  if (body.data.tags !== undefined) updates.tags = body.data.tags;
  if (body.data.author !== undefined) updates.author = body.data.author;
  const [row] = await db.update(knowledgeBaseTable).set(updates).where(eq(knowledgeBaseTable.id, params.data.id)).returning();
  if (!row) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(toApi(row));
});

router.delete("/knowledge-base/:id", async (req, res) => {
  const params = DeleteKnowledgeEntryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  await db.delete(knowledgeBaseTable).where(eq(knowledgeBaseTable.id, params.data.id));
  res.status(204).end();
});

function toApi(r: typeof knowledgeBaseTable.$inferSelect) {
  return {
    id: r.id,
    title: r.title,
    category: r.category,
    content: r.content,
    tags: r.tags,
    author: r.author,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

export default router;
