import { Activity, Apple, BookOpen, Brain, CalendarCheck, Droplets, HeartHandshake, Leaf, Moon, Smile, Sparkles, Users, Wind } from "lucide-react";

/** Icon per Natural Wellness category slug. Categories added later in the CMS fall back to a book. */
const ICONS: Record<string, typeof BookOpen> = {
  introduction: Sparkles, nutrition: Apple, "physical-wellness": Activity, "mental-wellness": Brain, "sleep-and-rest": Moon,
  "hydration-and-body-care": Droplets, "yoga-and-breathing": Wind, "environmental-wellness": Leaf, "healthy-ageing": HeartHandshake,
  "personal-care": Smile, "family-and-community": Users, "daily-planning": CalendarCheck,
};
export const wellnessIcon = (slug: string) => ICONS[slug] ?? BookOpen;
