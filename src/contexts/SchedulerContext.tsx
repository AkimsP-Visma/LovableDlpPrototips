// SchedulerContext - provides global state for the scheduler
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Shift, CellCoordinate, ClipboardData, Employee, Vacation, Wish } from '@/types/scheduler';
import { Absence } from '@/types/absence';
import { shifts as initialShifts, employees, vacations as initialVacations, wishes as initialWishes, absences as initialAbsences } from '@/data/mockData';
import { toast } from 'sonner';

interface SchedulerContextType {
  shifts: Shift[];
  wishes: Wish[];
  vacations: Vacation[];
  absences: Absence[];
  selectedCells: CellCoordinate[];
  clipboard: ClipboardData | null;
  employees: Employee[];
  advancedEditingMode: boolean;
  setAdvancedEditingMode: (value: boolean) => void;
  
  // Delete confirmation state
  pendingDelete: { shiftsCount: number; wishesCount: number } | null;
  setPendingDelete: (data: { shiftsCount: number; wishesCount: number } | null) => void;
  confirmDelete: () => void;
  
  // Selection actions
  selectCell: (coord: CellCoordinate, multiSelect?: boolean, rangeSelect?: boolean) => void;
  selectRange: (start: CellCoordinate, end: CellCoordinate) => void;
  selectColumn: (day: number, multiSelect?: boolean, rangeSelect?: boolean) => void;
  selectRow: (employeeId: string, multiSelect?: boolean, rangeSelect?: boolean) => void;
  selectColumnRange: (startDay: number, endDay: number) => void;
  selectRowRange: (startEmployeeId: string, endEmployeeId: string) => void;
  clearSelection: () => void;
  isSelected: (coord: CellCoordinate) => boolean;
  daysInMonth: number;
  
  // Clipboard actions
  copySelectedShifts: () => void;
  cutSelectedShifts: () => void;
  pasteShifts: (targetCoords?: CellCoordinate[]) => void;
  clearClipboard: () => void;
  getPastePreviewCells: () => CellCoordinate[];
  
  // Shift CRUD
  addShift: (shift: Omit<Shift, 'id'>) => void;
  updateShift: (id: string, updates: Partial<Shift>) => void;
  deleteShift: (id: string) => void;
  deleteSelectedShifts: () => void;
  requestDeleteSelectedShifts: () => void;
  
  // Bulk operations
  addShiftToMultipleCells: (shiftTemplate: Omit<Shift, 'id' | 'employeeId' | 'date'>, coords: CellCoordinate[]) => void;
  
  // Get shift for cell
  getShiftForCell: (employeeId: string, day: number) => Shift | undefined;
  getShiftsForCell: (employeeId: string, day: number) => Shift[];
  
  // Get wish for cell
  getWishForCell: (employeeId: string, day: number) => Wish | undefined;
  
  // Get vacation for cell (checks if day falls within any vacation range)
  getVacationForCell: (employeeId: string, day: number) => Vacation | undefined;
  
  // Get absence for cell
  getAbsenceForCell: (employeeId: string, day: number) => Absence | undefined;
  
  // Update absence
  updateAbsence: (id: string, updates: Partial<Absence>) => void;
}

const SchedulerContext = createContext<SchedulerContextType | undefined>(undefined);

export function SchedulerProvider({ children }: { children: React.ReactNode }) {
  const [shifts, setShifts] = useState<Shift[]>(initialShifts);
  const [wishes, setWishes] = useState<Wish[]>(initialWishes);
  const [vacations] = useState<Vacation[]>(initialVacations);
  const [absences, setAbsences] = useState<Absence[]>(initialAbsences);
  const [selectedCells, setSelectedCells] = useState<CellCoordinate[]>([]);
  const [clipboard, setClipboard] = useState<ClipboardData | null>(null);
  const [lastSelectedCell, setLastSelectedCell] = useState<CellCoordinate | null>(null);
  const [lastSelectedColumn, setLastSelectedColumn] = useState<number | null>(null);
  const [lastSelectedRow, setLastSelectedRow] = useState<string | null>(null);
  const [advancedEditingMode, setAdvancedEditingMode] = useState(true);
  const [pendingDelete, setPendingDelete] = useState<{ shiftsCount: number; wishesCount: number } | null>(null);
  
  // For now, hardcode January 2026 - this could be made dynamic
  const daysInMonth = 31;

  const getShiftForCell = useCallback((employeeId: string, day: number) => {
    return shifts.find(s => s.employeeId === employeeId && s.date === day);
  }, [shifts]);

  const getShiftsForCell = useCallback((employeeId: string, day: number) => {
    return shifts.filter(s => s.employeeId === employeeId && s.date === day);
  }, [shifts]);

  const getWishForCell = useCallback((employeeId: string, day: number) => {
    return wishes.find(w => w.employeeId === employeeId && w.date === day);
  }, [wishes]);

  const getVacationForCell = useCallback((employeeId: string, day: number) => {
    return vacations.find(v => 
      v.employeeId === employeeId && 
      day >= v.startDate && 
      day <= v.endDate
    );
  }, [vacations]);

  const getAbsenceForCell = useCallback((employeeId: string, day: number) => {
    return absences.find(a => 
      a.employeeId === employeeId && 
      day >= a.startDate && 
      day <= a.endDate
    );
  }, [absences]);

  const updateAbsence = useCallback((id: string, updates: Partial<Absence>) => {
    setAbsences(prev => prev.map(a => 
      a.id === id ? { ...a, ...updates } : a
    ));
  }, []);
  const isSelected = useCallback((coord: CellCoordinate) => {
    return selectedCells.some(c => c.employeeId === coord.employeeId && c.day === coord.day);
  }, [selectedCells]);

  const selectCell = useCallback((coord: CellCoordinate, multiSelect = false, rangeSelect = false) => {
    if (rangeSelect && lastSelectedCell) {
      // Select range from last selected to current
      const startEmployeeIdx = employees.findIndex(e => e.id === lastSelectedCell.employeeId);
      const endEmployeeIdx = employees.findIndex(e => e.id === coord.employeeId);
      const startDay = lastSelectedCell.day;
      const endDay = coord.day;
      
      const minEmpIdx = Math.min(startEmployeeIdx, endEmployeeIdx);
      const maxEmpIdx = Math.max(startEmployeeIdx, endEmployeeIdx);
      const minDay = Math.min(startDay, endDay);
      const maxDay = Math.max(startDay, endDay);
      
      const newSelection: CellCoordinate[] = [];
      for (let empIdx = minEmpIdx; empIdx <= maxEmpIdx; empIdx++) {
        for (let day = minDay; day <= maxDay; day++) {
          newSelection.push({ employeeId: employees[empIdx].id, day });
        }
      }
      setSelectedCells(newSelection);
    } else if (multiSelect) {
      // Toggle selection
      setSelectedCells(prev => {
        const exists = prev.some(c => c.employeeId === coord.employeeId && c.day === coord.day);
        if (exists) {
          return prev.filter(c => !(c.employeeId === coord.employeeId && c.day === coord.day));
        }
        return [...prev, coord];
      });
      setLastSelectedCell(coord);
    } else {
      // Single select
      setSelectedCells([coord]);
      setLastSelectedCell(coord);
    }
  }, [lastSelectedCell]);

  const selectRange = useCallback((start: CellCoordinate, end: CellCoordinate) => {
    const startEmployeeIdx = employees.findIndex(e => e.id === start.employeeId);
    const endEmployeeIdx = employees.findIndex(e => e.id === end.employeeId);
    const minEmpIdx = Math.min(startEmployeeIdx, endEmployeeIdx);
    const maxEmpIdx = Math.max(startEmployeeIdx, endEmployeeIdx);
    const minDay = Math.min(start.day, end.day);
    const maxDay = Math.max(start.day, end.day);
    
    const newSelection: CellCoordinate[] = [];
    for (let empIdx = minEmpIdx; empIdx <= maxEmpIdx; empIdx++) {
      for (let day = minDay; day <= maxDay; day++) {
        newSelection.push({ employeeId: employees[empIdx].id, day });
      }
    }
    setSelectedCells(newSelection);
  }, []);

  // Select entire column (all employees for a given day)
  const selectColumn = useCallback((day: number, multiSelect = false, rangeSelect = false) => {
    if (rangeSelect && lastSelectedColumn !== null) {
      // Select range of columns
      const minDay = Math.min(lastSelectedColumn, day);
      const maxDay = Math.max(lastSelectedColumn, day);
      const newSelection: CellCoordinate[] = [];
      for (let d = minDay; d <= maxDay; d++) {
        for (const emp of employees) {
          newSelection.push({ employeeId: emp.id, day: d });
        }
      }
      setSelectedCells(newSelection);
    } else if (multiSelect) {
      // Add/remove column from selection
      const columnCells = employees.map(emp => ({ employeeId: emp.id, day }));
      setSelectedCells(prev => {
        const hasColumn = columnCells.every(cc => 
          prev.some(p => p.employeeId === cc.employeeId && p.day === cc.day)
        );
        if (hasColumn) {
          return prev.filter(p => p.day !== day);
        }
        return [...prev, ...columnCells.filter(cc => 
          !prev.some(p => p.employeeId === cc.employeeId && p.day === cc.day)
        )];
      });
      setLastSelectedColumn(day);
    } else {
      // Single column select
      const columnCells = employees.map(emp => ({ employeeId: emp.id, day }));
      setSelectedCells(columnCells);
      setLastSelectedColumn(day);
    }
  }, [lastSelectedColumn]);

  const selectColumnRange = useCallback((startDay: number, endDay: number) => {
    const minDay = Math.min(startDay, endDay);
    const maxDay = Math.max(startDay, endDay);
    const newSelection: CellCoordinate[] = [];
    for (let d = minDay; d <= maxDay; d++) {
      for (const emp of employees) {
        newSelection.push({ employeeId: emp.id, day: d });
      }
    }
    setSelectedCells(newSelection);
  }, []);

  // Select entire row (all days for a given employee)
  const selectRow = useCallback((employeeId: string, multiSelect = false, rangeSelect = false) => {
    if (rangeSelect && lastSelectedRow !== null) {
      // Select range of rows
      const startIdx = employees.findIndex(e => e.id === lastSelectedRow);
      const endIdx = employees.findIndex(e => e.id === employeeId);
      const minIdx = Math.min(startIdx, endIdx);
      const maxIdx = Math.max(startIdx, endIdx);
      const newSelection: CellCoordinate[] = [];
      for (let empIdx = minIdx; empIdx <= maxIdx; empIdx++) {
        for (let day = 1; day <= daysInMonth; day++) {
          newSelection.push({ employeeId: employees[empIdx].id, day });
        }
      }
      setSelectedCells(newSelection);
    } else if (multiSelect) {
      // Add/remove row from selection
      const rowCells: CellCoordinate[] = [];
      for (let day = 1; day <= daysInMonth; day++) {
        rowCells.push({ employeeId, day });
      }
      setSelectedCells(prev => {
        const hasRow = rowCells.every(rc => 
          prev.some(p => p.employeeId === rc.employeeId && p.day === rc.day)
        );
        if (hasRow) {
          return prev.filter(p => p.employeeId !== employeeId);
        }
        return [...prev, ...rowCells.filter(rc => 
          !prev.some(p => p.employeeId === rc.employeeId && p.day === rc.day)
        )];
      });
      setLastSelectedRow(employeeId);
    } else {
      // Single row select
      const rowCells: CellCoordinate[] = [];
      for (let day = 1; day <= daysInMonth; day++) {
        rowCells.push({ employeeId, day });
      }
      setSelectedCells(rowCells);
      setLastSelectedRow(employeeId);
    }
  }, [lastSelectedRow, daysInMonth]);

  const selectRowRange = useCallback((startEmployeeId: string, endEmployeeId: string) => {
    const startIdx = employees.findIndex(e => e.id === startEmployeeId);
    const endIdx = employees.findIndex(e => e.id === endEmployeeId);
    const minIdx = Math.min(startIdx, endIdx);
    const maxIdx = Math.max(startIdx, endIdx);
    const newSelection: CellCoordinate[] = [];
    for (let empIdx = minIdx; empIdx <= maxIdx; empIdx++) {
      for (let day = 1; day <= daysInMonth; day++) {
        newSelection.push({ employeeId: employees[empIdx].id, day });
      }
    }
    setSelectedCells(newSelection);
  }, [daysInMonth]);

  const clearSelection = useCallback(() => {
    setSelectedCells([]);
    setLastSelectedCell(null);
    setLastSelectedColumn(null);
    setLastSelectedRow(null);
  }, []);

  const copySelectedShifts = useCallback(() => {
    // Get ALL shifts and wishes from each selected cell
    const selectedShifts = selectedCells
      .flatMap(coord => getShiftsForCell(coord.employeeId, coord.day));
    const selectedWishes = selectedCells
      .map(coord => getWishForCell(coord.employeeId, coord.day))
      .filter((w): w is Wish => w !== undefined);
    
    if (selectedShifts.length === 0 && selectedWishes.length === 0) {
      toast.info('Nav datu ko kopēt');
      return;
    }
    
    // Calculate selection anchor (top-left: first employee, first day)
    const minDay = Math.min(...selectedCells.map(c => c.day));
    const employeeIndices = selectedCells.map(c => employees.findIndex(e => e.id === c.employeeId));
    const minEmpIdx = Math.min(...employeeIndices);
    const selectionAnchor: CellCoordinate = { 
      employeeId: employees[minEmpIdx].id, 
      day: minDay 
    };
    
    const cellsWithData = selectedCells.filter(coord => 
      getShiftsForCell(coord.employeeId, coord.day).length > 0 || 
      getWishForCell(coord.employeeId, coord.day)
    );
    
    setClipboard({
      shifts: selectedShifts,
      wishes: selectedWishes,
      sourceCoordinates: cellsWithData,
      selectionAnchor,
      mode: 'copy'
    });
    
    const parts = [];
    if (selectedShifts.length > 0) parts.push(`${selectedShifts.length} maiņas`);
    if (selectedWishes.length > 0) parts.push(`${selectedWishes.length} vēlmes`);
    toast.success(`Nokopēti: ${parts.join(', ')}`);
  }, [selectedCells, getShiftsForCell, getWishForCell]);

  const cutSelectedShifts = useCallback(() => {
    // Get ALL shifts and wishes from each selected cell
    const selectedShifts = selectedCells
      .flatMap(coord => getShiftsForCell(coord.employeeId, coord.day));
    const selectedWishes = selectedCells
      .map(coord => getWishForCell(coord.employeeId, coord.day))
      .filter((w): w is Wish => w !== undefined);
    
    if (selectedShifts.length === 0 && selectedWishes.length === 0) {
      toast.info('Nav datu ko pārvietot');
      return;
    }
    
    // Calculate selection anchor (top-left: first employee, first day)
    const minDay = Math.min(...selectedCells.map(c => c.day));
    const employeeIndices = selectedCells.map(c => employees.findIndex(e => e.id === c.employeeId));
    const minEmpIdx = Math.min(...employeeIndices);
    const selectionAnchor: CellCoordinate = { 
      employeeId: employees[minEmpIdx].id, 
      day: minDay 
    };
    
    const cellsWithData = selectedCells.filter(coord => 
      getShiftsForCell(coord.employeeId, coord.day).length > 0 || 
      getWishForCell(coord.employeeId, coord.day)
    );
    
    // Copy to clipboard
    setClipboard({
      shifts: selectedShifts,
      wishes: selectedWishes,
      sourceCoordinates: cellsWithData,
      selectionAnchor,
      mode: 'copy'
    });
    
    // Delete immediately
    setShifts(prev => prev.filter(s => !selectedShifts.some(ss => ss.id === s.id)));
    setWishes(prev => prev.filter(w => !selectedWishes.some(sw => sw.id === w.id)));
    
    const parts = [];
    if (selectedShifts.length > 0) parts.push(`${selectedShifts.length} maiņas`);
    if (selectedWishes.length > 0) parts.push(`${selectedWishes.length} vēlmes`);
    toast.success(`Izgriezti: ${parts.join(', ')}`);
    clearSelection();
  }, [selectedCells, getShiftsForCell, getWishForCell, clearSelection]);

  const pasteShifts = useCallback((targetCoords?: CellCoordinate[]) => {
    if (!clipboard || (clipboard.shifts.length === 0 && clipboard.wishes.length === 0)) {
      toast.info('Starpliktuvē nav datu');
      return;
    }
    
    const targets = targetCoords || selectedCells;
    if (targets.length === 0) {
      toast.info('Izvēlieties šūnas kur ielīmēt');
      return;
    }
    
    // Use selection anchor (top-left of original selection) for offset calculation
    const firstTarget = targets[0];
    // Find the top-left of target selection
    const targetMinDay = Math.min(...targets.map(t => t.day));
    const targetEmpIndices = targets.map(t => employees.findIndex(e => e.id === t.employeeId));
    const targetMinEmpIdx = Math.min(...targetEmpIndices);
    const targetAnchor: CellCoordinate = {
      employeeId: employees[targetMinEmpIdx].id,
      day: targetMinDay
    };
    
    // Calculate offset from selection anchor to target anchor
    const dayOffset = targetAnchor.day - clipboard.selectionAnchor.day;
    const sourceEmpIdx = employees.findIndex(e => e.id === clipboard.selectionAnchor.employeeId);
    const targetEmpIdx = employees.findIndex(e => e.id === targetAnchor.employeeId);
    const empOffset = targetEmpIdx - sourceEmpIdx;
    
    // Create new shifts at target positions
    const newShifts: Shift[] = clipboard.shifts.map((shift, index) => {
      const sourceEmpIndex = employees.findIndex(e => e.id === shift.employeeId);
      const newEmpIndex = Math.min(Math.max(sourceEmpIndex + empOffset, 0), employees.length - 1);
      
      return {
        ...shift,
        id: `shift-${Date.now()}-${index}`,
        employeeId: employees[newEmpIndex].id,
        date: Math.max(1, Math.min(31, shift.date + dayOffset))
      };
    });
    
    // Create new wishes at target positions
    const newWishes: Wish[] = clipboard.wishes.map((wish, index) => {
      const sourceEmpIndex = employees.findIndex(e => e.id === wish.employeeId);
      const newEmpIndex = Math.min(Math.max(sourceEmpIndex + empOffset, 0), employees.length - 1);
      
      return {
        ...wish,
        id: `wish-${Date.now()}-${index}`,
        employeeId: employees[newEmpIndex].id,
        date: Math.max(1, Math.min(31, wish.date + dayOffset))
      };
    });
    
    if (newShifts.length > 0) setShifts(prev => [...prev, ...newShifts]);
    if (newWishes.length > 0) setWishes(prev => [...prev, ...newWishes]);
    
    const parts = [];
    if (newShifts.length > 0) parts.push(`${newShifts.length} maiņas`);
    if (newWishes.length > 0) parts.push(`${newWishes.length} vēlmes`);
    toast.success(`Ielīmēti: ${parts.join(', ')}`);
  }, [clipboard, selectedCells]);

  const clearClipboard = useCallback(() => {
    setClipboard(null);
    toast.info('Starpliktuve notīrīta');
  }, []);

  const getPastePreviewCells = useCallback((): CellCoordinate[] => {
    if (!clipboard || (clipboard.shifts.length === 0 && clipboard.wishes.length === 0) || selectedCells.length === 0) {
      return [];
    }
    
    if (clipboard.sourceCoordinates.length === 0) return [];
    
    // Find the top-left of target selection
    const targetMinDay = Math.min(...selectedCells.map(t => t.day));
    const targetEmpIndices = selectedCells.map(t => employees.findIndex(e => e.id === t.employeeId));
    const targetMinEmpIdx = Math.min(...targetEmpIndices);
    const targetAnchor: CellCoordinate = {
      employeeId: employees[targetMinEmpIdx].id,
      day: targetMinDay
    };
    
    // Calculate offset from selection anchor to target anchor
    const dayOffset = targetAnchor.day - clipboard.selectionAnchor.day;
    const sourceEmpIdx = employees.findIndex(e => e.id === clipboard.selectionAnchor.employeeId);
    const targetEmpIdx = employees.findIndex(e => e.id === targetAnchor.employeeId);
    const empOffset = targetEmpIdx - sourceEmpIdx;
    
    return clipboard.sourceCoordinates.map(sourceCoord => {
      const sourceEmpIndex = employees.findIndex(e => e.id === sourceCoord.employeeId);
      const newEmpIndex = Math.min(Math.max(sourceEmpIndex + empOffset, 0), employees.length - 1);
      const newDay = Math.max(1, Math.min(daysInMonth, sourceCoord.day + dayOffset));
      
      return {
        employeeId: employees[newEmpIndex].id,
        day: newDay
      };
    });
  }, [clipboard, selectedCells, daysInMonth]);

  const addShift = useCallback((shift: Omit<Shift, 'id'>) => {
    const newShift: Shift = {
      ...shift,
      id: `shift-${Date.now()}`
    };
    setShifts(prev => [...prev, newShift]);
    toast.success('Maiņa pievienota');
  }, []);

  const updateShift = useCallback((id: string, updates: Partial<Shift>) => {
    setShifts(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    toast.success('Maiņa atjaunināta');
  }, []);

  const deleteShift = useCallback((id: string) => {
    setShifts(prev => prev.filter(s => s.id !== id));
    toast.success('Maiņa dzēsta');
  }, []);

  const deleteSelectedShifts = useCallback(() => {
    // Get ALL shifts and wishes from each selected cell
    const shiftsToDelete = selectedCells
      .flatMap(coord => getShiftsForCell(coord.employeeId, coord.day));
    const wishesToDelete = selectedCells
      .map(coord => getWishForCell(coord.employeeId, coord.day))
      .filter((w): w is Wish => w !== undefined);
    
    if (shiftsToDelete.length === 0 && wishesToDelete.length === 0) {
      toast.info('Nav datu ko dzēst');
      return;
    }
    
    setShifts(prev => prev.filter(s => !shiftsToDelete.some(sd => sd.id === s.id)));
    setWishes(prev => prev.filter(w => !wishesToDelete.some(wd => wd.id === w.id)));
    
    const parts = [];
    if (shiftsToDelete.length > 0) parts.push(`${shiftsToDelete.length} maiņas`);
    if (wishesToDelete.length > 0) parts.push(`${wishesToDelete.length} vēlmes`);
    toast.success(`Dzēsti: ${parts.join(', ')}`);
    clearSelection();
  }, [selectedCells, getShiftsForCell, getWishForCell, clearSelection]);

  // Request delete with confirmation
  const requestDeleteSelectedShifts = useCallback(() => {
    const shiftsCount = selectedCells.reduce(
      (count, coord) => count + getShiftsForCell(coord.employeeId, coord.day).length,
      0
    );
    const wishesCount = selectedCells.reduce(
      (count, coord) => count + (getWishForCell(coord.employeeId, coord.day) ? 1 : 0),
      0
    );
    
    if (shiftsCount === 0 && wishesCount === 0) {
      toast.info('Nav datu ko dzēst');
      return;
    }
    
    setPendingDelete({ shiftsCount, wishesCount });
  }, [selectedCells, getShiftsForCell, getWishForCell]);

  // Confirm pending delete
  const confirmDelete = useCallback(() => {
    if (pendingDelete) {
      deleteSelectedShifts();
      setPendingDelete(null);
    }
  }, [pendingDelete, deleteSelectedShifts]);

  const addShiftToMultipleCells = useCallback((
    shiftTemplate: Omit<Shift, 'id' | 'employeeId' | 'date'>,
    coords: CellCoordinate[]
  ) => {
    const newShifts: Shift[] = coords.map((coord, index) => ({
      ...shiftTemplate,
      id: `shift-${Date.now()}-${index}`,
      employeeId: coord.employeeId,
      date: coord.day
    }));
    
    setShifts(prev => [...prev, ...newShifts]);
    toast.success(`Pievienotas ${newShifts.length} maiņas`);
  }, []);

  // Keyboard shortcuts (only in advanced mode)
  useEffect(() => {
    if (!advancedEditingMode) return;
    
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'c') {
          e.preventDefault();
          copySelectedShifts();
        } else if (e.key === 'x') {
          e.preventDefault();
          cutSelectedShifts();
        } else if (e.key === 'v') {
          e.preventDefault();
          pasteShifts();
        }
      }
      
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (selectedCells.length > 0) {
          e.preventDefault();
          requestDeleteSelectedShifts();
        }
      }
      
      if (e.key === 'Escape') {
        clearSelection();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [advancedEditingMode, copySelectedShifts, cutSelectedShifts, pasteShifts, requestDeleteSelectedShifts, clearSelection, selectedCells]);

  return (
    <SchedulerContext.Provider value={{
      shifts,
      wishes,
      vacations,
      absences,
      selectedCells,
      clipboard,
      employees,
      advancedEditingMode,
      setAdvancedEditingMode,
      pendingDelete,
      setPendingDelete,
      confirmDelete,
      daysInMonth,
      selectCell,
      selectRange,
      selectColumn,
      selectRow,
      selectColumnRange,
      selectRowRange,
      clearSelection,
      isSelected,
      copySelectedShifts,
      cutSelectedShifts,
      pasteShifts,
      clearClipboard,
      getPastePreviewCells,
      addShift,
      updateShift,
      deleteShift,
      deleteSelectedShifts,
      requestDeleteSelectedShifts,
      addShiftToMultipleCells,
      getShiftForCell,
      getShiftsForCell,
      getWishForCell,
      getVacationForCell,
      getAbsenceForCell,
      updateAbsence
    }}>
      {children}
    </SchedulerContext.Provider>
  );
}

export function useScheduler() {
  const context = useContext(SchedulerContext);
  if (!context) {
    throw new Error('useScheduler must be used within SchedulerProvider');
  }
  return context;
}
