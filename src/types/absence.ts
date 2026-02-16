// Absence types for employee scheduling
export type AbsenceType = 'DNL' | 'NDA';

export interface Absence {
  id: string;
  employeeId: string;
  startDate: number; // day of month
  endDate: number;   // day of month
  type: AbsenceType;
  description?: string;
  // If set, planning is allowed from this day onwards (within the absence period)
  allowPlanningFromDay?: number;
}

// Type labels and descriptions in Latvian
export const absenceTypeLabels: Record<AbsenceType, string> = {
  'DNL': 'Darba nespējas lapa',
  'NDA': 'Nav darba attiecības',
};

export const absenceTypeDescriptions: Record<AbsenceType, string> = {
  'DNL': 'Slimības lapa - var atļaut plānošanu',
  'NDA': 'Nav darba attiecības - plānošana nav iespējama',
};

// Helper to check if planning is allowed for a specific day
export function isPlanningAllowedForDay(absence: Absence, day: number): boolean {
  if (absence.type === 'NDA') return false;
  if (!absence.allowPlanningFromDay) return false;
  return day >= absence.allowPlanningFromDay;
}
