import { Calendar, Clock, LayoutList } from "lucide-react";
import { cn } from "@/lib/utils";

type ConfigSection = 'night-hours' | 'calendar' | 'planning-types';

interface ConfigSidebarProps {
  activeSection: ConfigSection;
  onSectionChange: (section: ConfigSection) => void;
}

const sections = [
  {
    id: 'night-hours' as ConfigSection,
    label: 'Nakts stundas',
    icon: Clock,
    disabled: true,
  },
  {
    id: 'calendar' as ConfigSection,
    label: 'Kalendārs',
    icon: Calendar,
    disabled: false,
  },
  {
    id: 'planning-types' as ConfigSection,
    label: 'Plānojuma veidi',
    icon: LayoutList,
    disabled: true,
  },
];

export function ConfigSidebar({ activeSection, onSectionChange }: ConfigSidebarProps) {
  return (
    <aside className="w-64 border-r bg-card/50 p-4">
      <nav className="space-y-1">
        {sections.map((section) => (
          <button
            key={section.id}
            onClick={() => !section.disabled && onSectionChange(section.id)}
            disabled={section.disabled}
            className={cn(
              "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
              activeSection === section.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
              section.disabled && "cursor-not-allowed opacity-50"
            )}
          >
            <section.icon className="h-4 w-4" />
            <span>{section.label}</span>
            {section.disabled && (
              <span className="ml-auto text-xs opacity-60">Drīzumā</span>
            )}
          </button>
        ))}
      </nav>
    </aside>
  );
}
