// P5 content performance: counts a reading of a live blog post. No cookie, no personal data and nothing about the visitor
// is stored, only the post's total. One count per address and post every 30 minutes; other sites cannot send counts.
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { clientIpFrom, hit } from "@/lib/rate-limit";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function POST(req: Request) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return new NextResponse(null, { status: 403 });
  const slug = (await req.text().catch(() => "")).trim().slice(0, 100);
  if (!SLUG.test(slug)) return new NextResponse(null, { status: 400 });
  if (hit("blogView", `${clientIpFrom(req.headers)}|${slug}`, 1, 30 * 60_000)) return new NextResponse(null, { status: 204 });
  // Raw SQL: a reading is not an edit, so updatedAt (the edit lock and the "updated" date) stays as it is.
  await db.$executeRaw`UPDATE "KnowledgeArticle" SET "views" = "views" + 1 WHERE "slug" = ${slug} AND "system" = 'BLOG' AND "status" = 'PUBLISHED'`;
  return new NextResponse(null, { status: 204 });
}
