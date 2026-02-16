import { Shift, Wish, ViewLayer, Vacation } from '@/types/scheduler';
import { Absence, isPlanningAllowedForDay } from '@/types/absence';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { VacationBlock } from './VacationBlock';
import { AbsenceBlock } from './AbsenceBlock';

interface ShiftBlockProps {
  shifts: Shift[];
  wish?: Wish;
  vacation?: Vacation;
  absence?: Absence;
  day: number;
  daysInMonth: number;
  activeLayers: ViewLayer[];
  showExternalShifts: boolean;
  onAbsenceClick?: () => void;
}

export function ShiftBlock({ shifts, wish, vacation, absence, day, daysInMonth, activeLayers, showExternalShifts, onAbsenceClick }: ShiftBlockProps) {
  const showTimeIntervals = activeLayers.includes('timeIntervals');
  const showHours = activeLayers.includes('hours');
  const showWishes = activeLayers.includes('wishes');

  // Filter out external shifts if toggle is off
  const visibleShifts = showExternalShifts 
    ? shifts 
    : shifts.filter(s => !s.isExternal);

  // If there's an absence, show it as a small indicator alongside other content
  if (absence) {
    // Check if planning is allowed for this specific day
    const canPlan = isPlanningAllowedForDay(absence, day);
    
    // If planning is not allowed, show only absence indicator
    if (!canPlan) {
      return (
        <div className="flex flex-col gap-0.5 p-0.5 h-full">
          <AbsenceBlock absence={absence} day={day} onClick={onAbsenceClick} />
        </div>
      );
    }
    
    // If planning is allowed, show absence indicator with shifts
    return (
      <div className="flex flex-col gap-0.5 p-0.5 h-full">
        <AbsenceBlock absence={absence} day={day} onClick={onAbsenceClick} />
        {visibleShifts.map((shift) => (
          <SingleShiftBlock 
            key={shift.id} 
            shift={shift} 
            showTimeIntervals={showTimeIntervals}
            showHours={showHours}
            compact={true}
          />
        ))}
        {wish && showWishes && <WishBlock wish={wish} />}
      </div>
    );
  }

  // Case 3: 3 or more shifts - show count
  if (visibleShifts.length >= 3) {
    const totalHours = visibleShifts.reduce((sum, s) => sum + s.hours, 0);
    return (
      <div className="flex flex-col gap-1 p-1 h-full">
        {vacation && <VacationBlock vacation={vacation} day={day} daysInMonth={daysInMonth} />}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="shift-block shift-standard">
              <span className="block truncate font-medium">
                {visibleShifts.length} maiņas
              </span>
              {showHours && (
                <span className="block text-[10px] opacity-75 mt-0.5">
                  {totalHours}h kopā
                </span>
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent side="top" className="text-xs max-w-xs">
            <p className="font-medium mb-1">{visibleShifts.length} maiņas</p>
            {visibleShifts.map((shift, idx) => (
              <p key={shift.id}>
                {idx + 1}. {shift.startTime} - {shift.endTime} ({shift.hours}h)
                {shift.isExternal && ` ↗ ${shift.externalDepartment}`}
              </p>
            ))}
          </TooltipContent>
        </Tooltip>
        {wish && showWishes && <WishBlock wish={wish} />}
      </div>
    );
  }

  // Case 1 & 2: 0-2 shifts - show each shift (and vacation/wish if present)
  return (
    <div className="flex flex-col gap-0.5 p-0.5 h-full">
      {vacation && <VacationBlock vacation={vacation} day={day} daysInMonth={daysInMonth} />}
      {visibleShifts.map((shift) => (
        <SingleShiftBlock 
          key={shift.id} 
          shift={shift} 
          showTimeIntervals={showTimeIntervals}
          showHours={showHours}
          compact={visibleShifts.length > 1 || !!vacation}
        />
      ))}
      {wish && showWishes && <WishBlock wish={wish} />}
    </div>
  );
}

interface SingleShiftBlockProps {
  shift: Shift;
  showTimeIntervals: boolean;
  showHours: boolean;
  compact?: boolean;
}

function SingleShiftBlock({ shift, showTimeIntervals, showHours, compact }: SingleShiftBlockProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div
          className={`shift-block ${shift.isExternal ? 'shift-external' : 'shift-standard'} ${compact ? 'py-0.5 text-[10px]' : ''}`}
        >
          {showTimeIntervals ? (
            <span className="block truncate">
              {shift.startTime} - {shift.endTime}
            </span>
          ) : (
            <span className="block truncate">
              {shift.isExternal ? `↗ ${shift.externalDepartment}` : 'Maiņa'}
            </span>
          )}
          
          {showHours && !compact && (
            <span className="block text-[10px] opacity-75 mt-0.5">
              {shift.hours}h
            </span>
          )}
          {showHours && compact && (
            <span className="ml-1 opacity-75">({shift.hours}h)</span>
          )}
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        <p className="font-medium">
          {shift.isExternal ? `Ārējā: ${shift.externalDepartment}` : 'Parastā maiņa'}
        </p>
        <p>{shift.startTime} - {shift.endTime} ({shift.hours} stundas)</p>
      </TooltipContent>
    </Tooltip>
  );
}

function WishBlock({ wish }: { wish: Wish }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="shift-block shift-wish">
          <span className="block truncate text-[10px]">
            ✦ {wish.preferredStart} - {wish.preferredEnd}
          </span>
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" className="text-xs">
        <p className="font-medium">Vēlme</p>
        <p>Vēlamais: {wish.preferredStart} - {wish.preferredEnd}</p>
      </TooltipContent>
    </Tooltip>
  );
}
