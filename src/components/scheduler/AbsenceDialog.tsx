import { useState, useEffect } from 'react';
import { Absence, absenceTypeLabels, isPlanningAllowedForDay } from '@/types/absence';
import { Employee } from '@/types/scheduler';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';
import { lv } from 'date-fns/locale';

interface AbsenceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  absence: Absence | null;
  employee?: Employee;
  currentMonth: Date;
  day: number;
  onUpdateAbsence?: (id: string, updates: Partial<Absence>) => void;
}

export function AbsenceDialog({
  open,
  onOpenChange,
  absence,
  employee,
  currentMonth,
  day,
  onUpdateAbsence,
}: AbsenceDialogProps) {
  const [allowPlanningFromThisDay, setAllowPlanningFromThisDay] = useState(false);

  useEffect(() => {
    if (absence) {
      setAllowPlanningFromThisDay(isPlanningAllowedForDay(absence, day));
    }
  }, [absence, day]);

  if (!absence || !employee) return null;

  const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
  const formattedDate = format(date, "d. MMMM", { locale: lv });

  const startDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), absence.startDate);
  const endDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), absence.endDate);
  const formattedStartDate = format(startDate, "d. MMM", { locale: lv });
  const formattedEndDate = format(endDate, "d. MMM", { locale: lv });

  const handleAllowPlanningChange = (checked: boolean) => {
    setAllowPlanningFromThisDay(checked);
    if (onUpdateAbsence) {
      if (checked) {
        onUpdateAbsence(absence.id, { allowPlanningFromDay: day });
      } else {
        onUpdateAbsence(absence.id, { allowPlanningFromDay: undefined });
      }
    }
  };

  const isNDA = absence.type === 'NDA';
  const isDNL = absence.type === 'DNL';

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base font-medium">
            {employee.name} {employee.position}, {formattedDate}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <h4 className="text-sm font-medium text-muted-foreground">Prombūtnes</h4>
          
          <div className="text-sm">
            {absenceTypeLabels[absence.type]}: no {formattedStartDate} līdz {formattedEndDate}
          </div>

          {isDNL && (
            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="allow-planning"
                checked={allowPlanningFromThisDay}
                onCheckedChange={handleAllowPlanningChange}
              />
              <Label 
                htmlFor="allow-planning" 
                className="text-sm cursor-pointer"
              >
                Atļaut plānot no šī datuma
              </Label>
            </div>
          )}

          {isNDA && (
            <p className="text-sm text-muted-foreground">
              Plānošana nav iespējama — nav darba attiecību.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
