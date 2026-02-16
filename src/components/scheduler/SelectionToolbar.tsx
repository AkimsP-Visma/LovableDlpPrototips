import { useScheduler } from '@/contexts/SchedulerContext';
import { Button } from '@/components/ui/button';
import { Copy, Scissors, ClipboardPaste, Trash2, Plus, X, ClipboardX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { BulkAddDialog } from './BulkAddDialog';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';

export function SelectionToolbar() {
  const { 
    selectedCells, 
    clipboard,
    copySelectedShifts, 
    cutSelectedShifts, 
    pasteShifts,
    clearClipboard,
    deleteSelectedShifts,
    clearSelection,
    getShiftsForCell,
    getWishForCell,
    advancedEditingMode
  } = useScheduler();
  
  const [bulkAddOpen, setBulkAddOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  // Count ALL shifts in selected cells (handles multiple shifts per cell)
  const selectedShiftsCount = selectedCells.reduce(
    (count, coord) => count + getShiftsForCell(coord.employeeId, coord.day).length,
    0
  );
  
  // Count wishes in selected cells
  const selectedWishesCount = selectedCells.reduce(
    (count, coord) => count + (getWishForCell(coord.employeeId, coord.day) ? 1 : 0),
    0
  );
  
  const hasData = selectedShiftsCount > 0 || selectedWishesCount > 0;

  // Only show in advanced mode with selections OR when clipboard has content
  if (!advancedEditingMode || (selectedCells.length === 0 && !clipboard)) return null;

  const handleDeleteClick = () => {
    if (hasData) {
      setDeleteConfirmOpen(true);
    }
  };

  const handleConfirmDelete = () => {
    deleteSelectedShifts();
    setDeleteConfirmOpen(false);
  };

  return (
    <>
      <div className={cn(
        "fixed bottom-6 left-1/2 -translate-x-1/2 z-50",
        "bg-background border shadow-lg rounded-lg p-2",
        "flex items-center gap-1",
        "animate-in slide-in-from-bottom-4 fade-in duration-200"
      )}>
        <div className="px-3 py-1.5 text-sm font-medium border-r mr-1">
          {selectedCells.length} {selectedCells.length === 1 ? 'šūna' : 'šūnas'}
          {(selectedShiftsCount > 0 || selectedWishesCount > 0) && (
            <span className="text-muted-foreground ml-1">
              ({selectedShiftsCount > 0 && `${selectedShiftsCount} maiņ.`}
              {selectedShiftsCount > 0 && selectedWishesCount > 0 && ', '}
              {selectedWishesCount > 0 && `${selectedWishesCount} vēlm.`})
            </span>
          )}
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={copySelectedShifts}
          disabled={!hasData}
          title="Kopēt (Ctrl+C)"
        >
          <Copy className="h-4 w-4 mr-1" />
          Kopēt
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={cutSelectedShifts}
          disabled={!hasData}
          title="Izgriezt (Ctrl+X)"
        >
          <Scissors className="h-4 w-4 mr-1" />
          Izgriezt
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => pasteShifts()}
          disabled={!clipboard}
          title="Ielīmēt (Ctrl+V)"
        >
          <ClipboardPaste className="h-4 w-4 mr-1" />
          Ielīmēt
          {clipboard && (
            <span className="ml-1 text-xs text-muted-foreground">
              ({clipboard.shifts.length + clipboard.wishes.length})
            </span>
          )}
        </Button>

        {clipboard && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearClipboard}
            title="Notīrīt starpliktvi"
            className="text-muted-foreground"
          >
            <ClipboardX className="h-4 w-4 mr-1" />
            Notīrīt ({clipboard.shifts.length + clipboard.wishes.length})
          </Button>
        )}
        
        <div className="w-px h-6 bg-border mx-1" />
        
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setBulkAddOpen(true)}
          title="Pievienot maiņu izvēlētajām šūnām"
        >
          <Plus className="h-4 w-4 mr-1" />
          Pievienot
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDeleteClick}
          disabled={!hasData}
          className="text-destructive hover:text-destructive"
          title="Dzēst (Delete)"
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Dzēst
        </Button>
        
        <div className="w-px h-6 bg-border mx-1" />
        
        <Button
          variant="ghost"
          size="icon"
          onClick={clearSelection}
          title="Noņemt atlasi (Esc)"
          className="h-8 w-8"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
      
      <BulkAddDialog 
        open={bulkAddOpen} 
        onOpenChange={setBulkAddOpen}
        targetCells={selectedCells}
      />
      
      <DeleteConfirmDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        shiftsCount={selectedShiftsCount}
        wishesCount={selectedWishesCount}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
