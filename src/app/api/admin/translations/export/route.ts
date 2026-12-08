// Export one language as { "key": "text" } (published text: file plus approved edits). Translation staff only.
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { isLocale } from "@/i18n/config";
import { FILE_MESSAGES } from "@/i18n/messages";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const s = await getSession();
  if (!s || !can(s.role, "translations:edit")) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const locale = new URL(req.url).searchParams.get("locale");
  if (!isLocale(locale)) return NextResponse.json({ error: "Unknown language" }, { status: 400 });
  const rows = await db.translationEntry.findMany({ where: { locale, value: { not: null } }, select: { key: true, value: true } });
  const out: Record<string, string> = {};
  for (const k of Object.keys(FILE_MESSAGES.en)) {
    const v = rows.find((r) => r.key === k)?.value ?? FILE_MESSAGES[locale][k];
    if (v !== undefined) out[k] = v;
  }
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="parmsukh-${locale}.json"` },
  });
}
