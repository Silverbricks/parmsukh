/** Notification categories. `locked` ones cannot be switched off. */
export const NOTIFICATION_CATEGORIES = {
  ACCOUNT: { locked: true }, SECURITY: { locked: true }, APPOINTMENTS: { locked: false }, HEALTH: { locked: false },
  ORDERS: { locked: false }, PAYMENTS: { locked: false }, RECEIPTS: { locked: true },
  PRESCRIPTIONS: { locked: false }, GENERAL: { locked: false },
} as const;
export type NotificationCategory = keyof typeof NOTIFICATION_CATEGORIES;
export const NOTIFICATION_CHANNELS = ["IN_APP", "EMAIL", "SMS", "PUSH"] as const;
export type NotificationChannel = (typeof NOTIFICATION_CHANNELS)[number];

/** Whether a message may be sent: locked categories always; otherwise unless the user switched that channel off. */
export function allowedToSend(category: string | null | undefined, channel: string, prefs: { category: string; channel: string; enabled: boolean }[]) {
  if (!category) return true; // legacy messages without a category are treated as essential
  const c = NOTIFICATION_CATEGORIES[category as NotificationCategory];
  if (!c || c.locked) return true;
  const p = prefs.find((x) => x.category === category && x.channel === channel);
  return p ? p.enabled : true;
}
