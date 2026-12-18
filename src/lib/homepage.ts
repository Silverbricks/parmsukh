import "server-only";
import { db } from "./db";
import { HOME_DRAFT_KEY, HOME_HISTORY_KEY, HOME_LAYOUT_KEY, parseHistory, parseLayout } from "./homepage-rules";

/** The published layout (what visitors see). */
export async function getHomeLayout() {
  const row = await db.clinicSetting.findUnique({ where: { key: HOME_LAYOUT_KEY } });
  return parseLayout(row?.value);
}

/** The unpublished draft, or null when there is none. */
export async function getHomeDraft() {
  const row = await db.clinicSetting.findUnique({ where: { key: HOME_DRAFT_KEY } });
  return row ? parseLayout(row.value) : null;
}

/** Earlier published layouts, newest first. */
export async function getHomeHistory() {
  const row = await db.clinicSetting.findUnique({ where: { key: HOME_HISTORY_KEY } });
  return parseHistory(row?.value);
}
