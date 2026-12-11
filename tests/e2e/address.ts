import type { Page } from "@playwright/test";

/** Fills the registration address (Emergency Services SRS §3.1): country and state drive the emergency numbers. */
export async function fillAddress(page: Page, o: { country?: string; region?: string; city?: string; street?: string; postcode?: string } = {}) {
  await page.selectOption("select[name=country]", o.country ?? "IN");
  await page.selectOption("select[name=region]", o.region ?? "IN-PB");
  await page.fill("input[name=city]", o.city ?? "Bathinda");
  await page.fill("input[name=street]", o.street ?? "12 Test Street");
  await page.fill("input[name=postcode]", o.postcode ?? "151001");
}
