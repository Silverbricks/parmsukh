// Export one content type for translators: English text, current translation (draft if any, else published)
// in the import format. Re-importing the file creates drafts for review. Translation staff only.
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { DEFAULT_LOCALE, isLocale } from "@/i18n/config";
import { db } from "@/lib/db";
import { contentItems } from "@/lib/content-sources";
import { CONTENT_FIELDS, isContentEntity, parseFields, sourceFields } from "@/lib/content-i18n";

export async function GET(req: Request) {
  const s = await getSession();
  if (!s || !can(s.role, "translations:edit")) return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  const sp = new URL(req.url).searchParams;
  const entity = sp.get("entity"), locale = sp.get("locale");
  if (!isContentEntity(entity) || !isLocale(locale) || locale === DEFAULT_LOCALE) return NextResponse.json({ error: "Unknown type or language" }, { status: 400 });
  const trs = new Map((await db.contentTranslation.findMany({ where: { entity, locale } })).map((r) => [r.entityId, r]));
  const out = (await contentItems(entity)).map(({ row: r }) => {
    const id = r.id as string;
    const tr = trs.get(id);
    const current = parseFields(tr?.draft ?? tr?.published);
    const english = sourceFields(entity, r);
    return {
      entity, id, locale, slug: (r.slug as string) ?? "",
      english,
      fields: Object.fromEntries(CONTENT_FIELDS[entity].filter((f) => english[f]).map((f) => [f, current[f] ?? ""])),
    };
  });
  return new NextResponse(JSON.stringify(out, null, 2), {
    headers: { "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="parmsukh-${entity}-${locale}.json"` },
  });
}
