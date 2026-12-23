// Maps the plain-text icon names used in the menu settings (lib/navigation.ts) to Lucide outline icons.
import {
  Accessibility, Activity, Apple, BadgeCheck, Baby, Bone, BookOpen, Brain, CalendarDays, CircleHelp, Dumbbell, FileText, Flower2,
  Footprints, HeartHandshake, HeartPulse, House, Info, Leaf, Lock, Mail, Mars, MessageCircle, Package, PersonStanding, Scale, Search,
  ShieldCheck, ShoppingBag, Smile, Sparkles, Sprout, Stethoscope, Truck, Users, Venus, Droplets, Wind, type LucideIcon,
} from "lucide-react";
import type { NavIconName } from "@/lib/navigation";

const ICONS: Record<NavIconName, LucideIcon> = {
  house: House, "heart-pulse": HeartPulse, leaf: Leaf, stethoscope: Stethoscope, "book-open": BookOpen, "shopping-bag": ShoppingBag, info: Info,
  mars: Mars, venus: Venus, "heart-handshake": HeartHandshake, baby: Baby, smile: Smile, brain: Brain, activity: Activity, apple: Apple,
  sparkles: Sparkles, bone: Bone, dumbbell: Dumbbell, users: Users, flower: Flower2, sprout: Sprout, "person-standing": PersonStanding,
  scale: Scale, calendar: CalendarDays, "message-circle": MessageCircle, "badge-check": BadgeCheck, search: Search, "file-text": FileText,
  "circle-help": CircleHelp, footprints: Footprints, accessibility: Accessibility, package: Package, truck: Truck,
  "shield-check": ShieldCheck, mail: Mail, lock: Lock, droplets: Droplets, wind: Wind,
};

/** Decorative icon: always shown next to a text label, so it is hidden from screen readers. */
export function NavIcon({ name, size = 20, className = "" }: { name: NavIconName; size?: number; className?: string }) {
  const I = ICONS[name] ?? Info;
  return <I size={size} strokeWidth={1.75} aria-hidden="true" focusable="false" className={className} />;
}
