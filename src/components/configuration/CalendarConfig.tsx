import { useState, useMemo } from "react";
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, addDays, isSameMonth, isSameDay, getYear, getMonth } from "date-fns";
import { lv } from "date-fns/locale";
import { CalendarIcon, Plus, Trash2, ChevronDown, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toast } from "@/hooks/use-toast";
import {
  CalendarEntry,
  DayType,
  dayTypeLabels,
  dayTypeColors,
} from "@/types/configuration";

const WEEKDAYS = ['P', 'O', 'T', 'C', 'P', 'S', 'S'];

function MiniMonthCalendar({ 
  year, 
  month, 
  entries, 
  onDayClick,
  onDeleteEntry 
}: { 
  year: number; 
  month: number; 
  entries: CalendarEntry[];
  onDayClick: (date: Date, entry?: CalendarEntry) => void;
  onDeleteEntry: (id: string) => void;
}) {
  const [selectedEntry, setSelectedEntry] = useState<CalendarEntry | null>(null);
  
  const monthDate = new Date(year, month, 1);
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const days: Date[] = [];
  let day = calendarStart;
  while (day <= calendarEnd) {
    days.push(day);
    day = addDays(day, 1);
  }

  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }

  const getEntryForDay = (date: Date) => {
    return entries.find(entry => isSameDay(entry.date, date));
  };

  const getDayClass = (date: Date, entry?: CalendarEntry) => {
    const isCurrentMonth = isSameMonth(date, monthDate);
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    if (!isCurrentMonth) {
      return "text-muted-foreground/30";
    }

    if (entry) {
      switch (entry.dayType) {
        case 'holiday':
          return "bg-rose-500 text-white font-bold";
        case 'weekend':
          return "bg-amber-500 text-white font-bold";
        case 'workday':
          return "bg-blue-500 text-white font-bold";
      }
    }

    if (isWeekend) {
      return "text-amber-600 font-medium";
    }

    return "text-foreground";
  };

  return (
    <div className="border rounded-lg p-3 bg-card">
      <h4 className="text-base font-semibold text-center mb-3 capitalize">
        {format(monthDate, 'LLLL', { locale: lv })}
      </h4>
      
      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {WEEKDAYS.map((day, i) => (
          <div 
            key={i} 
            className={cn(
              "text-xs font-bold text-center py-1",
              i >= 5 ? "text-amber-600" : "text-muted-foreground"
            )}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="space-y-1">
        {weeks.map((week, weekIndex) => (
          <div key={weekIndex} className="grid grid-cols-7 gap-1">
            {week.map((date, dayIndex) => {
              const entry = getEntryForDay(date);
              const isCurrentMonth = isSameMonth(date, monthDate);
              
              return (
                <Popover key={dayIndex}>
                  <PopoverTrigger asChild>
                    <button
                      className={cn(
                        "h-8 w-full text-sm rounded-md transition-all hover:ring-2 hover:ring-primary",
                        getDayClass(date, entry),
                        !isCurrentMonth && "pointer-events-none"
                      )}
                      disabled={!isCurrentMonth}
                    >
                      {format(date, 'd')}
                    </button>
                  </PopoverTrigger>
                  {isCurrentMonth && entry && (
                    <PopoverContent className="w-64 p-3" align="center">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="font-semibold">
                            {format(date, 'dd.MM.yyyy')}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 text-destructive hover:text-destructive"
                            onClick={() => onDeleteEntry(entry.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={cn(
                            "h-3 w-3 rounded-full",
                            dayTypeColors[entry.dayType]
                          )} />
                          <span className="text-sm">{dayTypeLabels[entry.dayType]}</span>
                        </div>
                        {entry.description && (
                          <p className="text-sm text-muted-foreground">
                            {entry.description}
                          </p>
                        )}
                      </div>
                    </PopoverContent>
                  )}
                </Popover>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CalendarConfig() {
  const [entries, setEntries] = useState<CalendarEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedDayType, setSelectedDayType] = useState<DayType>('workday');
  const [description, setDescription] = useState('');
  const [expandedYears, setExpandedYears] = useState<Set<string>>(new Set());

  // Group entries by year
  const groupedByYear = useMemo(() => {
    const yearGroups: Record<string, CalendarEntry[]> = {};
    entries.forEach((entry) => {
      const yearKey = format(entry.date, 'yyyy');
      if (!yearGroups[yearKey]) {
        yearGroups[yearKey] = [];
      }
      yearGroups[yearKey].push(entry);
    });
    return Object.entries(yearGroups)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([year, yearEntries]) => ({
        year: parseInt(year),
        entries: yearEntries,
      }));
  }, [entries]);

  // Get all months that have entries for a year
  const getMonthsForYear = (year: number, yearEntries: CalendarEntry[]) => {
    const monthsWithEntries = new Set<number>();
    yearEntries.forEach(entry => {
      monthsWithEntries.add(getMonth(entry.date));
    });
    // Return all 12 months so the calendar is complete
    return Array.from({ length: 12 }, (_, i) => i);
  };

  const toggleYear = (year: string) => {
    setExpandedYears(prev => {
      const next = new Set(prev);
      if (next.has(year)) {
        next.delete(year);
      } else {
        next.add(year);
      }
      return next;
    });
  };

  const handleAddEntry = () => {
    if (!selectedDate) {
      toast({
        title: "Kļūda",
        description: "Lūdzu izvēlies datumu",
        variant: "destructive",
      });
      return;
    }

    const exists = entries.some(
      (entry) => format(entry.date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
    );

    if (exists) {
      toast({
        title: "Kļūda",
        description: "Šis datums jau ir pievienots",
        variant: "destructive",
      });
      return;
    }

    const newEntry: CalendarEntry = {
      id: crypto.randomUUID(),
      date: selectedDate,
      dayType: selectedDayType,
      description: description || undefined,
    };

    setEntries((prev) => [...prev, newEntry].sort((a, b) => a.date.getTime() - b.date.getTime()));
    
    // Auto-expand the year for the new entry
    const yearKey = format(selectedDate, 'yyyy');
    setExpandedYears(prev => new Set(prev).add(yearKey));
    
    setSelectedDate(undefined);
    setDescription('');

    toast({
      title: "Saglabāts",
      description: `${format(selectedDate, 'dd.MM.yyyy')} pievienots kā ${dayTypeLabels[selectedDayType].toLowerCase()}`,
    });
  };

  const handleDeleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
    toast({
      title: "Dzēsts",
      description: "Ieraksts veiksmīgi dzēsts",
    });
  };

  const handleDayClick = (date: Date, entry?: CalendarEntry) => {
    // For now, just show info via popover
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Kalendārs</h2>
        <p className="text-muted-foreground">
          Konfigurē īpašās dienas - svētku dienas, brīvdienas un darba dienas
        </p>
      </div>

      {/* Add new entry form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Pievienot jaunu dienu</CardTitle>
          <CardDescription>
            Izvēlies datumu un norādi dienas veidu
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Calendar - built-in navigation */}
            <div className="flex-shrink-0">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="rounded-md border pointer-events-auto"
              />
            </div>

            {/* Form fields */}
            <div className="flex flex-col gap-4 flex-1">
              {selectedDate && (
                <div className="p-3 rounded-lg bg-muted">
                  <span className="text-sm text-muted-foreground">Izvēlētais datums:</span>
                  <p className="font-semibold text-lg">
                    {format(selectedDate, "dd.MM.yyyy", { locale: lv })}
                  </p>
                  <p className="text-sm text-muted-foreground capitalize">
                    {format(selectedDate, "EEEE", { locale: lv })}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Dienas veids</label>
                <ToggleGroup
                  type="single"
                  value={selectedDayType}
                  onValueChange={(value) => {
                    if (value) setSelectedDayType(value as DayType);
                  }}
                  className="justify-start flex-wrap"
                >
                  <ToggleGroupItem
                    value="workday"
                    className={cn(
                      "gap-2 px-4 data-[state=on]:bg-blue-500 data-[state=on]:text-white border",
                      selectedDayType === "workday" && "ring-2 ring-blue-500 ring-offset-2"
                    )}
                  >
                    <div className="h-2.5 w-2.5 rounded-full bg-blue-500 data-[state=on]:bg-white" />
                    Darba diena
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="weekend"
                    className={cn(
                      "gap-2 px-4 data-[state=on]:bg-amber-500 data-[state=on]:text-white border",
                      selectedDayType === "weekend" && "ring-2 ring-amber-500 ring-offset-2"
                    )}
                  >
                    <div className="h-2.5 w-2.5 rounded-full bg-amber-500 data-[state=on]:bg-white" />
                    Brīvdiena
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="holiday"
                    className={cn(
                      "gap-2 px-4 data-[state=on]:bg-rose-500 data-[state=on]:text-white border",
                      selectedDayType === "holiday" && "ring-2 ring-rose-500 ring-offset-2"
                    )}
                  >
                    <div className="h-2.5 w-2.5 rounded-full bg-rose-500 data-[state=on]:bg-white" />
                    Svētku diena
                  </ToggleGroupItem>
                </ToggleGroup>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium">Apraksts (neobligāti)</label>
                <Input
                  placeholder="piem. Jāņi"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <Button onClick={handleAddEntry} className="gap-2 mt-2 w-fit" disabled={!selectedDate}>
                <Plus className="h-4 w-4" />
                Pievienot
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Entries list - mini calendars by year */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Saglabātās dienas</CardTitle>
          {entries.length === 0 && (
            <CardDescription>Nav pievienotu dienu</CardDescription>
          )}
        </CardHeader>
        <CardContent>
          {entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CalendarIcon className="h-12 w-12 text-muted-foreground/50 mb-3" />
              <p className="text-muted-foreground">
                Pievieno pirmo dienu, lai tā parādītos šeit
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {groupedByYear.map(({ year, entries: yearEntries }) => {
                const isYearExpanded = expandedYears.has(year.toString());
                
                return (
                  <Collapsible key={year} open={isYearExpanded} onOpenChange={() => toggleYear(year.toString())}>
                    <CollapsibleTrigger className="flex items-center gap-2 w-full p-3 rounded-lg hover:bg-muted transition-colors border">
                      {isYearExpanded ? (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      )}
                      <span className="font-bold text-lg">{year}. gads</span>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-3">
                        {getMonthsForYear(year, yearEntries).map((month) => (
                          <MiniMonthCalendar
                            key={`${year}-${month}`}
                            year={year}
                            month={month}
                            entries={yearEntries.filter(e => getMonth(e.date) === month)}
                            onDayClick={handleDayClick}
                            onDeleteEntry={handleDeleteEntry}
                          />
                        ))}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-blue-500" />
          <span>Darba diena</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-amber-500" />
          <span>Brīvdiena</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded-full bg-rose-500" />
          <span>Svētku diena</span>
        </div>
      </div>
    </div>
  );
}
