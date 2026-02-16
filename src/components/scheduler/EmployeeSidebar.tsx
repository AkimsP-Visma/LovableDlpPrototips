import { useState, useCallback } from 'react';
import { Employee } from '@/types/scheduler';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { useScheduler } from '@/contexts/SchedulerContext';

interface EmployeeSidebarProps {
  employees: Employee[];
  rowHeight: number;
}

export function EmployeeSidebar({ employees, rowHeight }: EmployeeSidebarProps) {
  const { 
    advancedEditingMode, 
    selectRow, 
    selectRowRange, 
    selectedCells,
    daysInMonth 
  } = useScheduler();
  
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<string | null>(null);

  const isRowSelected = useCallback((employeeId: string) => {
    // Check if all cells in the row are selected
    for (let day = 1; day <= daysInMonth; day++) {
      if (!selectedCells.some(c => c.employeeId === employeeId && c.day === day)) {
        return false;
      }
    }
    return true;
  }, [selectedCells, daysInMonth]);

  const isRowPartiallySelected = useCallback((employeeId: string) => {
    return selectedCells.some(c => c.employeeId === employeeId) && !isRowSelected(employeeId);
  }, [selectedCells, isRowSelected]);

  const handleRowClick = useCallback((e: React.MouseEvent, employeeId: string) => {
    if (!advancedEditingMode) return;
    
    const multiSelect = e.ctrlKey || e.metaKey;
    const rangeSelect = e.shiftKey;
    selectRow(employeeId, multiSelect, rangeSelect);
  }, [advancedEditingMode, selectRow]);

  const handleMouseDown = useCallback((e: React.MouseEvent, employeeId: string) => {
    if (advancedEditingMode && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      setIsDragging(true);
      setDragStart(employeeId);
    }
  }, [advancedEditingMode]);

  const handleMouseEnter = useCallback((employeeId: string) => {
    if (isDragging && dragStart) {
      selectRowRange(dragStart, employeeId);
    }
  }, [isDragging, dragStart, selectRowRange]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragStart(null);
  }, []);

  return (
    <div 
      className="flex-shrink-0 w-[220px] border-r bg-card"
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Galvene */}
      <div className="h-12 flex items-center px-4 border-b bg-scheduler-header-bg">
        <span className="text-sm font-medium text-muted-foreground">Komandas dalībnieki</span>
      </div>

      {/* Employee List */}
      <div className="overflow-y-auto">
        {employees.map((employee, index) => {
          const rowSelected = isRowSelected(employee.id);
          const partiallySelected = isRowPartiallySelected(employee.id);
          
          return (
            <div
              key={employee.id}
              className={cn(
                "flex items-center gap-3 px-4 border-b transition-colors animate-slide-in select-none",
                advancedEditingMode && "cursor-pointer hover:bg-accent/50",
                advancedEditingMode && rowSelected && "bg-primary/10",
                advancedEditingMode && partiallySelected && "bg-primary/5",
                isDragging && "cursor-crosshair"
              )}
              style={{ 
                height: `${rowHeight}px`,
                animationDelay: `${index * 50}ms`,
              }}
              onClick={(e) => handleRowClick(e, employee.id)}
              onMouseDown={(e) => handleMouseDown(e, employee.id)}
              onMouseEnter={() => handleMouseEnter(employee.id)}
            >
              <Avatar className="h-8 w-8 flex-shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-medium">
                  {employee.avatar}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{employee.name}</p>
                <p className="text-xs text-muted-foreground truncate">{employee.position}</p>
              </div>
              {advancedEditingMode && rowSelected && (
                <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
