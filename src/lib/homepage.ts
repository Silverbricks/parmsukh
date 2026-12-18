import "server-only";
import { db } from "./db";
import { HOME_LAYOUT_KEY, parseLayout } from "./homepage-rules";

export async function getHomeLayout() {
  const row = await db.clinicSetting.findUnique({ where: { key: HOME_LAYOUT_KEY } });
  return parseLayout(row?.value);
}
