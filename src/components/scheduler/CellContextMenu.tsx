import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { Copy, Scissors, ClipboardPaste, Trash2, Plus, Edit } from 'lucide-react';
import { useScheduler } from '@/contexts/SchedulerContext';
import { CellCoordinate, Shift, Employee } from '@/types/scheduler';
import { useState } from 'react';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';

interface CellContextMenuProps {
  children: React.ReactNode;
  coordinate: CellCoordinate;
  shift?: Shift;
  employee: Employee;
  onEditClick: () => void;
}

export function CellContextMenu({ 
  children, 
  coordinate, 
  shift,
  employee,
  onEditClick
}: CellContextMenuProps) {
  const {
    selectedCells,
    clipboard,
    selectCell,
    copySelectedShifts,
    cutSelectedShifts,
    pasteShifts,
    deleteSelectedShifts,
    deleteShift,
    isSelected,
    getShiftForCell,
    getShiftsForCell,
    getWishForCell
  } = useScheduler();

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [pendingDeleteType, setPendingDeleteType] = useState<'single' | 'multiple'>('single');

  const isCurrentCellSelected = isSelected(coordinate);
  const selectedShiftsCount = selectedCells.filter(
    coord => getShiftForCell(coord.employeeId, coord.day)
  ).length;

  // Calculate actual counts for delete confirmation
  const getDeleteCounts = () => {
    if (pendingDeleteType === 'single' && shift) {
      return { shiftsCount: 1, wishesCount: 0 };
    }
    const shiftsCount = selectedCells.reduce(
      (count, coord) => count + getShiftsForCell(coord.employeeId, coord.day).length,
      0
    );
    const wishesCount = selectedCells.reduce(
      (count, coord) => count + (getWishForCell(coord.employeeId, coord.day) ? 1 : 0),
      0
    );
    return { shiftsCount, wishesCount };
  };

  const handleContextMenu = () => {
    // If cell not selected, select it (single selection)
    if (!isCurrentCellSelected) {
      selectCell(coordinate);
    }
  };

  const handleDeleteSingleClick = () => {
    setPendingDeleteType('single');
    setDeleteConfirmOpen(true);
  };

  const handleDeleteMultipleClick = () => {
    setPendingDeleteType('multiple');
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (pendingDeleteType === 'single' && shift) {
      deleteShift(shift.id);
    } else {
      deleteSelectedShifts();
    }
    setDeleteConfirmOpen(false);
  };

  const { shiftsCount, wishesCount } = getDeleteCounts();

  return (
    <>
      <ContextMenu>
        <ContextMenuTrigger asChild onContextMenu={handleContextMenu}>
          {children}
        </ContextMenuTrigger>
        <ContextMenuContent className="w-48">
          {shift ? (
            <ContextMenuItem onClick={onEditClick}>
              <Edit className="h-4 w-4 mr-2" />
              Rediģēt maiņu
            </ContextMenuItem>
          ) : (
            <ContextMenuItem onClick={onEditClick}>
              <Plus className="h-4 w-4 mr-2" />
              Pievienot maiņu
            </ContextMenuItem>
          )}
          
          <ContextMenuSeparator />
          
          <ContextMenuItem 
            onClick={copySelectedShifts}
            disabled={selectedShiftsCount === 0}
          >
            <Copy className="h-4 w-4 mr-2" />
            Kopēt
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+C</span>
          </ContextMenuItem>
          
          <ContextMenuItem 
            onClick={cutSelectedShifts}
            disabled={selectedShiftsCount === 0}
          >
            <Scissors className="h-4 w-4 mr-2" />
            Izgriezt
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+X</span>
          </ContextMenuItem>
          
          <ContextMenuItem 
            onClick={() => pasteShifts()}
            disabled={!clipboard}
          >
            <ClipboardPaste className="h-4 w-4 mr-2" />
            Ielīmēt
            {clipboard && <span className="ml-1">({clipboard.shifts.length})</span>}
            <span className="ml-auto text-xs text-muted-foreground">Ctrl+V</span>
          </ContextMenuItem>
          
          <ContextMenuSeparator />
          
          {shift && selectedCells.length <= 1 ? (
            <ContextMenuItem 
              onClick={handleDeleteSingleClick}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Dzēst maiņu
            </ContextMenuItem>
          ) : (
            <ContextMenuItem 
              onClick={handleDeleteMultipleClick}
              disabled={selectedShiftsCount === 0}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Dzēst ({selectedShiftsCount})
              <span className="ml-auto text-xs text-muted-foreground">Del</span>
            </ContextMenuItem>
          )}
        </ContextMenuContent>
      </ContextMenu>
      
      <DeleteConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        shiftsCount={shiftsCount}
        wishesCount={wishesCount}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
