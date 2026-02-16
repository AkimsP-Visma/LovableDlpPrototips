import { Vacation, VacationType } from '@/types/scheduler';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface VacationBlockProps {
  vacation: Vacation;
  day: number;
  daysInMonth: number;
}

const vacationTypeLabels: Record<VacationType, string> = {
  vacation: 'Atvaļinājums',
  sick_leave: 'Slimības lapa',
  business_trip: 'Komandējums',
};

export function VacationBlock({ vacation, day, daysInMonth }: VacationBlockProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="vacation-block shift-block flex items-center justify-center rounded-md">
          <span className="truncate text-[10px] font-medium">
            {vacationTypeLabels[vacation.type]}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        <p className="font-medium">
          {vacationTypeLabels[vacation.type]}
        </p>
        <p>{vacation.startDate}. - {vacation.endDate}. diena</p>
        {vacation.description && (
          <p className="text-muted-foreground mt-1">{vacation.description}</p>
        )}
      </TooltipContent>
    </Tooltip>
  );
}
