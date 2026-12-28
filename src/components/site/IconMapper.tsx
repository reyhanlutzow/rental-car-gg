import {
  Award,
  Briefcase,
  Building2,
  CalendarDays,
  CalendarRange,
  Car,
  Clock,
  FileCheck2,
  KeyRound,
  MapPin,
  Plane,
  ShieldCheck,
  UserCheck,
  Users,
  type LucideIcon,
} from 'lucide-react';

export const SERVICE_ICON_MAP: Record<string, LucideIcon> = {
  CalendarDays,
  CalendarRange,
  FileCheck2,
  Building2,
  UserCheck,
  KeyRound,
  Plane,
  Briefcase,
  Car,
  ShieldCheck,
  MapPin,
  Clock,
  Award,
  Users,
};

export const SERVICE_ICON_OPTIONS = Object.keys(SERVICE_ICON_MAP);

export function ServiceIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  const Icon = SERVICE_ICON_MAP[name] || Car;
  return <Icon className={className} aria-hidden="true" />;
}
