import type { Page } from "@playwright/test";

/** Fills the registration address (country, state, city, street, postcode). */
export async function fillAddress(page: Page, o: { country?: string; region?: string; city?: string; street?: string; postcode?: string } = {}) {
  await page.selectOption("select[name=country]", o.country ?? "IN");
  await page.selectOption("select[name=region]", o.region ?? "IN-PB");
  await page.fill("input[name=city]", o.city ?? "Bathinda");
  await page.fill("input[name=street]", o.street ?? "12 Test Street");
  await page.fill("input[name=postcode]", o.postcode ?? "151001");
}

/** Patient Registry SRS fields on /register: title, gender and the single Terms + Privacy consent. */
export async function fillRegistryBasics(page: Page, o: { title?: string; gender?: string } = {}) {
  await page.selectOption("select[name=title]", o.title ?? "MR");
  await page.selectOption("select[name=gender]", o.gender ?? "MALE");
  await page.check("input[name=consent_TERMS_PRIVACY]");
}
