export interface Employee {
  id: string;
  name: string;
  position: string;
  avatar: string;
  department: string;
}

export interface Shift {
  id: string;
  employeeId: string;
  date: number; // day of month
  startTime: string;
  endTime: string;
  hours: number;
  isExternal: boolean;
  externalDepartment?: string;
  notes?: string;
  breakMinutes?: number;
}

export interface Wish {
  id: string;
  employeeId: string;
  date: number;
  preferredStart: string;
  preferredEnd: string;
}

export type VacationType = 'vacation' | 'sick_leave' | 'business_trip';

export interface Vacation {
  id: string;
  employeeId: string;
  startDate: number; // day of month
  endDate: number;   // day of month
  type: VacationType;
  description?: string;
}

export type ViewLayer = 'timeIntervals' | 'hours' | 'wishes' | 'external';

export interface SchedulerState {
  currentMonth: Date;
  activeLayers: ViewLayer[];
  showExternalShifts: boolean;
}

// Cell selection types
export interface CellCoordinate {
  employeeId: string;
  day: number;
}

export interface ClipboardData {
  shifts: Shift[];
  wishes: Wish[];
  sourceCoordinates: CellCoordinate[];
  selectionAnchor: CellCoordinate; // Top-left corner of original selection
  mode: 'copy' | 'cut';
}
