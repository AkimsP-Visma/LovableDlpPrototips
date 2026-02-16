import { Absence, absenceTypeLabels, isPlanningAllowedForDay } from '@/types/absence';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface AbsenceBlockProps {
  absence: Absence;
  day: number;
  onClick?: () => void;
}

export function AbsenceBlock({ absence, day, onClick }: AbsenceBlockProps) {
  // Check if planning is allowed for this specific day
  const canPlan = isPlanningAllowedForDay(absence, day);
  
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={cn(
            'absence-block flex items-center justify-center',
            canPlan && 'absence-block-allowed'
          )}
          onClick={(e) => {
            e.stopPropagation();
            onClick?.();
          }}
        >
          <span className="font-semibold text-[11px]">
            {absence.type}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        <p className="font-medium">{absenceTypeLabels[absence.type]}</p>
        <p>
          {absence.startDate}. - {absence.endDate}. datums
        </p>
        {absence.description && (
          <p className="text-muted-foreground">{absence.description}</p>
        )}
        {canPlan && (
          <p className="text-green-600 mt-1">✓ Plānošana atļauta no {absence.allowPlanningFromDay}. datuma</p>
        )}
      </TooltipContent>
    </Tooltip>
  );
}
