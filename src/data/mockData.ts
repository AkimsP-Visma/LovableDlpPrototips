import { Employee, Shift, Wish, Vacation } from '@/types/scheduler';
import { Absence } from '@/types/absence';

export const employees: Employee[] = [
  {
    id: 'emp-1',
    name: 'Līga Bērziņa',
    position: 'Vecākā māsa',
    avatar: 'LB',
    department: 'Neatliekamā palīdzība',
  },
  {
    id: 'emp-2',
    name: 'Jānis Kalniņš',
    position: 'Ārsts',
    avatar: 'JK',
    department: 'Neatliekamā palīdzība',
  },
  {
    id: 'emp-3',
    name: 'Anna Ozola',
    position: 'Māsa',
    avatar: 'AO',
    department: 'Neatliekamā palīdzība',
  },
  {
    id: 'emp-4',
    name: 'Mārtiņš Liepiņš',
    position: 'Tehniķis',
    avatar: 'ML',
    department: 'Neatliekamā palīdzība',
  },
  {
    id: 'emp-5',
    name: 'Kristīne Vītola',
    position: 'Koordinatore',
    avatar: 'KV',
    department: 'Neatliekamā palīdzība',
  },
];

export const shifts: Shift[] = [
  // Līga Bērziņa - Regular shifts + 1 external
  { id: 's1', employeeId: 'emp-1', date: 2, startTime: '08:00', endTime: '16:00', hours: 8, isExternal: false },
  { id: 's2', employeeId: 'emp-1', date: 3, startTime: '08:00', endTime: '16:00', hours: 8, isExternal: false },
  { id: 's3', employeeId: 'emp-1', date: 6, startTime: '06:00', endTime: '14:00', hours: 8, isExternal: true, externalDepartment: 'Intensīvā terapija' },
  { id: 's4', employeeId: 'emp-1', date: 8, startTime: '14:00', endTime: '22:00', hours: 8, isExternal: false },
  { id: 's5', employeeId: 'emp-1', date: 9, startTime: '08:00', endTime: '16:00', hours: 8, isExternal: false },
  { id: 's6', employeeId: 'emp-1', date: 13, startTime: '08:00', endTime: '16:00', hours: 8, isExternal: false },
  // Example: 2 shifts on same day
  { id: 's6b', employeeId: 'emp-1', date: 13, startTime: '18:00', endTime: '22:00', hours: 4, isExternal: false },
  
  // Jānis Kalniņš
  { id: 's7', employeeId: 'emp-2', date: 1, startTime: '07:00', endTime: '19:00', hours: 12, isExternal: false },
  { id: 's8', employeeId: 'emp-2', date: 3, startTime: '07:00', endTime: '19:00', hours: 12, isExternal: false },
  { id: 's9', employeeId: 'emp-2', date: 5, startTime: '07:00', endTime: '19:00', hours: 12, isExternal: false },
  { id: 's10', employeeId: 'emp-2', date: 10, startTime: '19:00', endTime: '07:00', hours: 12, isExternal: false },
  { id: 's11', employeeId: 'emp-2', date: 12, startTime: '07:00', endTime: '15:00', hours: 8, isExternal: true, externalDepartment: 'Ķirurģija' },
  // Example: 3 shifts on same day (should show count)
  { id: 's11b', employeeId: 'emp-2', date: 5, startTime: '20:00', endTime: '23:00', hours: 3, isExternal: false },
  { id: 's11c', employeeId: 'emp-2', date: 5, startTime: '23:30', endTime: '02:00', hours: 2.5, isExternal: true, externalDepartment: 'Pediatrija' },
  
  // Anna Ozola
  { id: 's12', employeeId: 'emp-3', date: 2, startTime: '14:00', endTime: '22:00', hours: 8, isExternal: false },
  { id: 's13', employeeId: 'emp-3', date: 4, startTime: '06:00', endTime: '14:00', hours: 8, isExternal: false },
  { id: 's14', employeeId: 'emp-3', date: 7, startTime: '08:00', endTime: '16:00', hours: 8, isExternal: false },
  { id: 's15', employeeId: 'emp-3', date: 9, startTime: '08:00', endTime: '16:00', hours: 8, isExternal: false },
  { id: 's16', employeeId: 'emp-3', date: 11, startTime: '14:00', endTime: '22:00', hours: 8, isExternal: false },
  
  // Mārtiņš Liepiņš
  { id: 's17', employeeId: 'emp-4', date: 1, startTime: '08:00', endTime: '16:00', hours: 8, isExternal: false },
  { id: 's18', employeeId: 'emp-4', date: 2, startTime: '08:00', endTime: '16:00', hours: 8, isExternal: false },
  { id: 's19', employeeId: 'emp-4', date: 5, startTime: '06:00', endTime: '14:00', hours: 8, isExternal: true, externalDepartment: 'Radioloģija' },
  { id: 's20', employeeId: 'emp-4', date: 8, startTime: '08:00', endTime: '16:00', hours: 8, isExternal: false },
  { id: 's21', employeeId: 'emp-4', date: 10, startTime: '08:00', endTime: '16:00', hours: 8, isExternal: false },
  
  // Kristīne Vītola
  { id: 's22', employeeId: 'emp-5', date: 1, startTime: '09:00', endTime: '17:00', hours: 8, isExternal: false },
  { id: 's23', employeeId: 'emp-5', date: 2, startTime: '09:00', endTime: '17:00', hours: 8, isExternal: false },
  { id: 's24', employeeId: 'emp-5', date: 3, startTime: '09:00', endTime: '17:00', hours: 8, isExternal: false },
  { id: 's25', employeeId: 'emp-5', date: 6, startTime: '09:00', endTime: '17:00', hours: 8, isExternal: false },
  { id: 's26', employeeId: 'emp-5', date: 7, startTime: '09:00', endTime: '17:00', hours: 8, isExternal: false },
];

export const wishes: Wish[] = [
  // First half - mixed with shifts and absences
  { id: 'w1', employeeId: 'emp-1', date: 4, preferredStart: '08:00', preferredEnd: '14:00' },
  { id: 'w2', employeeId: 'emp-2', date: 2, preferredStart: '07:00', preferredEnd: '15:00' },
  { id: 'w3', employeeId: 'emp-3', date: 3, preferredStart: '10:00', preferredEnd: '18:00' },
  { id: 'w4', employeeId: 'emp-4', date: 6, preferredStart: '06:00', preferredEnd: '14:00' },
  { id: 'w5', employeeId: 'emp-5', date: 7, preferredStart: '09:00', preferredEnd: '15:00' },
  { id: 'w6', employeeId: 'emp-1', date: 10, preferredStart: '12:00', preferredEnd: '20:00' },
  { id: 'w7', employeeId: 'emp-2', date: 6, preferredStart: '08:00', preferredEnd: '16:00' },
  // Second half
  { id: 'w8', employeeId: 'emp-1', date: 15, preferredStart: '08:00', preferredEnd: '14:00' },
  { id: 'w9', employeeId: 'emp-2', date: 16, preferredStart: '07:00', preferredEnd: '15:00' },
  { id: 'w10', employeeId: 'emp-3', date: 14, preferredStart: '10:00', preferredEnd: '18:00' },
  { id: 'w11', employeeId: 'emp-5', date: 17, preferredStart: '09:00', preferredEnd: '15:00' },
];

export const vacations: Vacation[] = [
  // Jānis Kalniņš - atvaļinājums
  { id: 'v3', employeeId: 'emp-2', startDate: 8, endDate: 9, type: 'vacation', description: 'Īss atvaļinājums' },
];

// Absences - DNL (sick leave) and NDA (no employment relationship)
export const absences: Absence[] = [
  // Mārtiņš Liepiņš - DNL from day 6 to end of month
  { 
    id: 'abs-1', 
    employeeId: 'emp-4', 
    startDate: 6, 
    endDate: 31, 
    type: 'DNL', 
    description: 'Slimības lapa'
  },
  // Kristīne Vītola - DNL from day 20 onwards
  { 
    id: 'abs-2', 
    employeeId: 'emp-5', 
    startDate: 20, 
    endDate: 31, 
    type: 'DNL', 
    description: 'Slimības lapa'
  },
];

export const getDaysInMonth = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
};

export const getFirstDayOfMonth = (date: Date): number => {
  return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
};

export const isWeekend = (date: Date, day: number): boolean => {
  const dayOfWeek = new Date(date.getFullYear(), date.getMonth(), day).getDay();
  return dayOfWeek === 0 || dayOfWeek === 6;
};

export const isToday = (date: Date, day: number): boolean => {
  const today = new Date();
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    day === today.getDate()
  );
};
