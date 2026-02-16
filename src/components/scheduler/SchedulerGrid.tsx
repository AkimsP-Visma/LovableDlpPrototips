import { useState, useRef, useCallback } from 'react';
import { Employee, ViewLayer, CellCoordinate, Shift } from '@/types/scheduler';
import { Absence } from '@/types/absence';
import { getDaysInMonth, isWeekend, isToday } from '@/data/mockData';
import { ShiftBlock } from './ShiftBlock';
import { ShiftEditDialog } from './ShiftEditDialog';
import { ShiftPickerDialog } from './ShiftPickerDialog';
import { AbsenceDialog } from './AbsenceDialog';
import { CellContextMenu } from './CellContextMenu';
import { cn } from '@/lib/utils';
import { useScheduler } from '@/contexts/SchedulerContext';

interface SchedulerGridProps {
  currentMonth: Date;
  employees: Employee[];
  activeLayers: ViewLayer[];
  showExternalShifts: boolean;
  rowHeight: number;
}

export function SchedulerGrid({
  currentMonth,
  employees,
  activeLayers,
  showExternalShifts,
  rowHeight,
}: SchedulerGridProps) {
  const { 
    shifts, 
    selectCell, 
    selectRange, 
    selectColumn,
    selectColumnRange,
    isSelected,
    getShiftForCell,
    getShiftsForCell,
    getVacationForCell,
    getWishForCell,
    getAbsenceForCell,
    updateAbsence,
    advancedEditingMode,
    clearSelection,
    selectedCells,
    daysInMonth,
    clipboard,
    getPastePreviewCells
  } = useScheduler();
  
  const monthDays = getDaysInMonth(currentMonth);
  const days = Array.from({ length: monthDays }, (_, i) => i + 1);
  
  // Edit dialog state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editCoordinate, setEditCoordinate] = useState<CellCoordinate | null>(null);
  const [editingShift, setEditingShift] = useState<Shift | undefined>(undefined);
  
  // Picker dialog state (for multiple shifts)
  const [pickerDialogOpen, setPickerDialogOpen] = useState(false);
  const [pickerCoordinate, setPickerCoordinate] = useState<CellCoordinate | null>(null);
  const [pickerShifts, setPickerShifts] = useState<Shift[]>([]);
  
  // Absence dialog state
  const [absenceDialogOpen, setAbsenceDialogOpen] = useState(false);
  const [absenceDialogDay, setAbsenceDialogDay] = useState<number>(1);
  const [selectedAbsence, setSelectedAbsence] = useState<Absence | null>(null);
  const [absenceEmployee, setAbsenceEmployee] = useState<Employee | undefined>(undefined);
  
  // Drag selection state for cells
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<CellCoordinate | null>(null);
  
  // Drag selection state for column headers
  const [isHeaderDragging, setIsHeaderDragging] = useState(false);
  const [headerDragStart, setHeaderDragStart] = useState<number | null>(null);
  
  const gridRef = useRef<HTMLDivElement>(null);


  const getDayName = (day: number) => {
    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
    return date.toLocaleDateString('lv-LV', { weekday: 'short' });
  };

  const handleCellClick = useCallback((
    e: React.MouseEvent, 
    coord: CellCoordinate
  ) => {
    if (advancedEditingMode) {
      const multiSelect = e.ctrlKey || e.metaKey;
      const rangeSelect = e.shiftKey;
      selectCell(coord, multiSelect, rangeSelect);
    } else {
      // Simplified mode: check if multiple shifts exist
      const cellShifts = getShiftsForCell(coord.employeeId, coord.day);
      clearSelection();
      
      if (cellShifts.length > 1) {
        // Show picker dialog for multiple shifts
        setPickerCoordinate(coord);
        setPickerShifts(cellShifts);
        setPickerDialogOpen(true);
      } else {
        // Single or no shift - open edit dialog directly
        setEditCoordinate(coord);
        setEditingShift(cellShifts[0]);
        setEditDialogOpen(true);
      }
    }
  }, [advancedEditingMode, selectCell, clearSelection, getShiftsForCell]);

  const handleCellDoubleClick = useCallback((coord: CellCoordinate) => {
    const cellShifts = getShiftsForCell(coord.employeeId, coord.day);
    
    if (cellShifts.length > 1) {
      // Show picker dialog for multiple shifts
      setPickerCoordinate(coord);
      setPickerShifts(cellShifts);
      setPickerDialogOpen(true);
    } else {
      // Single or no shift - open edit dialog directly
      setEditCoordinate(coord);
      setEditingShift(cellShifts[0]);
      setEditDialogOpen(true);
    }
  }, [getShiftsForCell]);

  // Handler when a specific shift is selected from picker
  const handleEditSpecificShift = useCallback((shift: Shift) => {
    setEditCoordinate(pickerCoordinate);
    setEditingShift(shift);
    setEditDialogOpen(true);
  }, [pickerCoordinate]);

  // Handler for adding new shift from picker
  const handleAddNewFromPicker = useCallback(() => {
    setEditCoordinate(pickerCoordinate);
    setEditingShift(undefined);
    setEditDialogOpen(true);
  }, [pickerCoordinate]);

  const handleMouseDown = useCallback((e: React.MouseEvent, coord: CellCoordinate) => {
    if (advancedEditingMode && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      setIsDragging(true);
      setDragStart(coord);
    }
  }, [advancedEditingMode]);

  const handleMouseEnter = useCallback((coord: CellCoordinate) => {
    if (isDragging && dragStart) {
      selectRange(dragStart, coord);
    }
  }, [isDragging, dragStart, selectRange]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragStart(null);
    setIsHeaderDragging(false);
    setHeaderDragStart(null);
  }, []);

  // Global mouse up listener
  const handleGlobalMouseUp = useCallback(() => {
    if (isDragging || isHeaderDragging) {
      setIsDragging(false);
      setDragStart(null);
      setIsHeaderDragging(false);
      setHeaderDragStart(null);
    }
  }, [isDragging, isHeaderDragging]);

  // Column header click handlers
  const handleHeaderClick = useCallback((e: React.MouseEvent, day: number) => {
    if (!advancedEditingMode) return;
    
    const multiSelect = e.ctrlKey || e.metaKey;
    const rangeSelect = e.shiftKey;
    selectColumn(day, multiSelect, rangeSelect);
  }, [advancedEditingMode, selectColumn]);

  const handleHeaderMouseDown = useCallback((e: React.MouseEvent, day: number) => {
    if (advancedEditingMode && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      setIsHeaderDragging(true);
      setHeaderDragStart(day);
    }
  }, [advancedEditingMode]);

  const handleHeaderMouseEnter = useCallback((day: number) => {
    if (isHeaderDragging && headerDragStart !== null) {
      selectColumnRange(headerDragStart, day);
    }
  }, [isHeaderDragging, headerDragStart, selectColumnRange]);

  // Check if entire column is selected
  const isColumnSelected = useCallback((day: number) => {
    return employees.every(emp => 
      selectedCells.some(c => c.employeeId === emp.id && c.day === day)
    );
  }, [employees, selectedCells]);

  // Get paste preview cells
  const pastePreviewCells = clipboard ? getPastePreviewCells() : [];
  
  const isPastePreview = useCallback((coord: CellCoordinate) => {
    return pastePreviewCells.some(c => c.employeeId === coord.employeeId && c.day === coord.day);
  }, [pastePreviewCells]);

  const editEmployee = editCoordinate 
    ? employees.find(e => e.id === editCoordinate.employeeId) 
    : undefined;

  const pickerEmployee = pickerCoordinate
    ? employees.find(e => e.id === pickerCoordinate.employeeId)
    : undefined;

  return (
    <>
      <div 
        ref={gridRef}
        className="flex-1 overflow-auto scrollbar-thin select-none"
        onMouseUp={handleGlobalMouseUp}
        onMouseLeave={handleGlobalMouseUp}
      >
        <div className="min-w-max">
          {/* Day Headers */}
          <div className="flex sticky top-0 z-10 bg-scheduler-header-bg border-b">
            {days.map((day) => {
              const weekend = isWeekend(currentMonth, day);
              const today = isToday(currentMonth, day);
              const columnSelected = advancedEditingMode && isColumnSelected(day);

              return (
                <div
                  key={day}
                  className={cn(
                    'w-24 flex-shrink-0 h-12 flex flex-col items-center justify-center border-r text-center transition-colors select-none',
                    weekend && 'bg-scheduler-weekend-bg',
                    today && 'bg-scheduler-today-bg',
                    advancedEditingMode && 'cursor-pointer hover:bg-accent/50',
                    columnSelected && 'bg-primary/10',
                    isHeaderDragging && 'cursor-crosshair'
                  )}
                  onClick={(e) => handleHeaderClick(e, day)}
                  onMouseDown={(e) => handleHeaderMouseDown(e, day)}
                  onMouseEnter={() => handleHeaderMouseEnter(day)}
                  onMouseUp={handleMouseUp}
                >
                  <span className={cn(
                    'text-xs text-muted-foreground',
                    today && 'text-primary font-medium'
                  )}>
                    {getDayName(day)}
                  </span>
                  <span className={cn(
                    'text-sm font-medium',
                    today && 'text-primary'
                  )}>
                    {day}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Grid Rows */}
          {employees.map((employee, index) => (
            <div 
              key={employee.id} 
              className="flex animate-fade-in"
              style={{ animationDelay: `${index * 30}ms` }}
            >
              {days.map((day) => {
                const coord: CellCoordinate = { employeeId: employee.id, day };
                const cellShifts = getShiftsForCell(employee.id, day);
                const shift = cellShifts[0]; // First shift for context menu compatibility
                const wish = getWishForCell(employee.id, day);
                const vacation = getVacationForCell(employee.id, day);
                const absence = getAbsenceForCell(employee.id, day);
                const weekend = isWeekend(currentMonth, day);
                const today = isToday(currentMonth, day);
                const selected = isSelected(coord);
                const pastePreview = isPastePreview(coord);

                const handleAbsenceClick = () => {
                  if (absence) {
                    setSelectedAbsence(absence);
                    setAbsenceDialogDay(day);
                    setAbsenceEmployee(employee);
                    setAbsenceDialogOpen(true);
                  }
                };

                return (
                  <CellContextMenu
                    key={`${employee.id}-${day}`}
                    coordinate={coord}
                    shift={shift}
                    employee={employee}
                    onEditClick={() => handleCellDoubleClick(coord)}
                  >
                    <div
                      className={cn(
                        'scheduler-grid-cell w-24 flex-shrink-0 cursor-pointer transition-colors',
                        weekend && 'scheduler-weekend',
                        today && 'scheduler-today',
                        advancedEditingMode && selected && 'ring-2 ring-primary ring-inset bg-primary/10',
                        advancedEditingMode && pastePreview && !selected && 'ring-2 ring-dashed ring-orange-400 bg-orange-50',
                        advancedEditingMode && isDragging && 'cursor-crosshair'
                      )}
                      style={{ height: `${rowHeight}px` }}
                      onClick={(e) => handleCellClick(e, coord)}
                      onDoubleClick={advancedEditingMode ? () => handleCellDoubleClick(coord) : undefined}
                      onMouseDown={(e) => handleMouseDown(e, coord)}
                      onMouseEnter={() => handleMouseEnter(coord)}
                      onMouseUp={handleMouseUp}
                    >
                      <ShiftBlock
                        shifts={cellShifts}
                        wish={wish}
                        vacation={vacation}
                        absence={absence}
                        day={day}
                        daysInMonth={monthDays}
                        activeLayers={activeLayers}
                        showExternalShifts={showExternalShifts}
                        onAbsenceClick={handleAbsenceClick}
                      />
                    </div>
                  </CellContextMenu>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      <ShiftPickerDialog
        open={pickerDialogOpen}
        onOpenChange={setPickerDialogOpen}
        coordinate={pickerCoordinate}
        shifts={pickerShifts}
        employee={pickerEmployee}
        onEditShift={handleEditSpecificShift}
        onAddNew={handleAddNewFromPicker}
      />

      <ShiftEditDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        coordinate={editCoordinate}
        existingShift={editingShift}
        employee={editEmployee}
      />

      <AbsenceDialog
        open={absenceDialogOpen}
        onOpenChange={setAbsenceDialogOpen}
        absence={selectedAbsence}
        employee={absenceEmployee}
        currentMonth={currentMonth}
        day={absenceDialogDay}
        onUpdateAbsence={updateAbsence}
      />
    </>
  );
}
