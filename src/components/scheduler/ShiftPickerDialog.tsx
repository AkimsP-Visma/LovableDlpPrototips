import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Shift, CellCoordinate, Employee } from '@/types/scheduler';
import { useScheduler } from '@/contexts/SchedulerContext';
import { Trash2, Pencil, Plus, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ShiftPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coordinate: CellCoordinate | null;
  shifts: Shift[];
  employee?: Employee;
  onEditShift: (shift: Shift) => void;
  onAddNew: () => void;
}

export function ShiftPickerDialog({
  open,
  onOpenChange,
  coordinate,
  shifts,
  employee,
  onEditShift,
  onAddNew,
}: ShiftPickerDialogProps) {
  const { deleteShift } = useScheduler();

  const handleDelete = (shift: Shift, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteShift(shift.id);
    if (shifts.length <= 1) {
      onOpenChange(false);
    }
  };

  const handleEdit = (shift: Shift) => {
    onOpenChange(false);
    onEditShift(shift);
  };

  const handleAddNew = () => {
    onOpenChange(false);
    onAddNew();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Izvēlieties maiņu</DialogTitle>
          {employee && coordinate && (
            <p className="text-sm text-muted-foreground">
              {employee.name} • {coordinate.day}. datums
            </p>
          )}
        </DialogHeader>

        <div className="space-y-2 py-2">
          {shifts.map((shift, index) => (
            <div
              key={shift.id}
              className={cn(
                'flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors hover:bg-accent/50',
                shift.isExternal 
                  ? 'border-blue-200 bg-blue-50/50' 
                  : 'border-border bg-card'
              )}
              onClick={() => handleEdit(shift)}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium',
                  shift.isExternal 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-primary/10 text-primary'
                )}>
                  {index + 1}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="font-medium">
                      {shift.startTime} - {shift.endTime}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      ({shift.hours}h)
                    </span>
                  </div>
                  {shift.isExternal && (
                    <p className="text-xs text-blue-600 mt-0.5">
                      ↗ {shift.externalDepartment}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleEdit(shift);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={(e) => handleDelete(shift, e)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}

          {/* Add new shift button */}
          <Button
            variant="outline"
            className="w-full mt-2"
            onClick={handleAddNew}
          >
            <Plus className="h-4 w-4 mr-2" />
            Pievienot jaunu maiņu
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
