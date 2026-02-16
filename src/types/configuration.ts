export type DayType = 'workday' | 'weekend' | 'holiday';

export interface CalendarEntry {
  id: string;
  date: Date;
  dayType: DayType;
  description?: string;
}

export const dayTypeLabels: Record<DayType, string> = {
  workday: 'Darba diena',
  weekend: 'Brīvdiena',
  holiday: 'Svētku diena',
};

export const dayTypeColors: Record<DayType, string> = {
  workday: 'bg-blue-500',
  weekend: 'bg-amber-500',
  holiday: 'bg-rose-500',
};
