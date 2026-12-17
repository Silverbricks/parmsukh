# PARMSUKH – gap report against the Master Completion Directive (17 Dec 2026)

Production at audit: **70e741e**. Method: code and database audit (server logic checked, not just pages). Legend:
**OK** working · **PARTIAL** · **MISSING** · **OWNER** needs owner input/credentials/decision.

## Ecommerce
| Area | State | Gap |
|---|---|---|
| Products, single SKU | OK | no variants/attributes (MISSING) |
| Product images / gallery | MISSING | `Product.images` never written or shown; placeholder artwork |
| Categories admin | PARTIAL | create-only; no edit, sort or kind (equipment categories impossible from Admin) |
| Batches, expiry, stock adjustments | OK | dashboard lists only; no alert emails |
| Shipping | PARTIAL | hard-coded ₹60 / free over ₹999; no zones/rates/couriers; tracking number shown as text, no link |
| Returns | PARTIAL | no reason, no per-item return, no restock/quarantine record |
| Coupons | PARTIAL | percent only; no fixed amount, minimum order, usage limits, per-customer or first-order rules |
| Wishlist, reviews/ratings, back-in-stock | MISSING | |
| Sales/stock/finance reports, CSV | PARTIAL | live figures; no CSV for orders/revenue, no GST or stock valuation report |
| Multi-currency | PARTIAL | prices and orders INR only; checkout is India-only (6-digit PIN) – **OWNER**: AU/UK/US/CA pricing, currency and shipping |
| Abandoned cart | MISSING | cart is browser-only |
| Loyalty, referral | MISSING | |

## Payments
| Method | State | Gap |
|---|---|---|
| Razorpay, Stripe | OK (code) | **OWNER**: accounts, keys, live approval |
| Cash on delivery | OK | per country, limit; delivered COD orders become paid |
| PayPal | MISSING | |
| Bank transfer | MISSING | **OWNER**: account details |
| PayID | MISSING | **OWNER**: PayID; only meaningful with AUD pricing |
| Several methods per country | MISSING | one provider per country today |
| Appointment online payment | MISSING | bookings are always pay-at-clinic |
| Payment receipt to customer, payment alert to staff | MISSING | order confirmation only |

## Communication
| Area | State | Gap |
|---|---|---|
| Email (Resend) + delivery/bounce log, test email | OK | **OWNER**: DNS (send MX/SPF) – nothing is delivered until fixed |
| SMS (Twilio/MSG91), log | OK | no test-SMS button, no delivery callbacks; **OWNER**: provider + DLT |
| OTP (email, SMS) | OK | expiry, attempts, resend limits, hashed |
| Editable templates | MISSING | text in code/locale files |
| Retry of failed notifications | MISSING | failed/queued rows never re-sent |
| Staff alerts (new order, appointment, payment, low stock) | MISSING | only security alerts |
| Unsubscribe / marketing consent | PARTIAL | consent stored, never used; no unsubscribe link |
| Support tickets / messaging | PARTIAL | enquiries without threads; threaded messaging only for Men's Health |
| WhatsApp | MISSING | **OWNER**: provider |

## SEO, content, marketing
| Area | State | Gap |
|---|---|---|
| Sitemap, robots, canonical, hreflang | OK | |
| SEO fields | PARTIAL | articles/conditions only; no keywords, noindex, OG image; products/policies none |
| Structured data | PARTIAL | MedicalWebPage, Breadcrumb, FAQ; no Organization, Product, Article |
| Twitter cards, social links, GA4/Search Console | MISSING | **OWNER**: Google accounts, social URLs |
| Broken-link / duplicate-meta report | MISSING | |
| Knowledge articles workflow, revisions, schedule, translations | OK | no tags, reading time; markdown-lite editor |
| Blog/news, success stories, video library | MISSING | testimonials must be moderated and kept apart from clinical evidence |
| Offers (OTO), newsletters, abandoned cart, back-in-stock | MISSING | consent-based |

## Accounts, admin, security
| Area | State | Gap |
|---|---|---|
| Roles/RBAC (14 roles), staff 2FA, audit log (~148 actions) | OK | no Support Staff role |
| Session management | PARTIAL | sign-out-everywhere on password change; no device list or standalone button |
| Account deletion | PARTIAL | request only; no tracked workflow |
| System health page | MISSING | only /api/health |

## Build order (this programme)
1. **R3 – checkout and payments:** several methods per country; PayPal; bank transfer and PayID with reference, proof upload and staff
   verification; payment receipts and staff alerts; shipping rates and tracking links; returns with reasons and restock decision;
   coupon rules; product images and category management.
2. **R4 – communication and support:** editable templates, retry of failed notifications, test SMS, staff alerts, unsubscribe,
   support tickets with threads.
3. **R5 – appointments and engagement:** online appointment payment, reviews/ratings with moderation, feedback/complaints, wishlist,
   back-in-stock.
4. **R6 – SEO and content:** SEO fields for every content type, OG/Twitter, Organization/Product/Article data, GA4/Search Console
   settings with consent, social links, link and metadata reports, blog/news/stories/video.
5. **R7 – growth and operations:** offers, abandoned cart, newsletters, loyalty, referral, CSV reports, deletion workflow, device
   sessions, system health.

Each release: tests, staging, backup + rehearsal, production. Real-money payments stay off until the owner's approval.
