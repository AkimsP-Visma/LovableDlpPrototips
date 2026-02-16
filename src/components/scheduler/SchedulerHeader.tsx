import { SlidersHorizontal, Filter, Layers, Check, MousePointer2, Grid3X3, HelpCircle, Mouse, Keyboard, SquareMousePointer, FileSpreadsheet } from 'lucide-react';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Switch } from '@/components/ui/switch';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ViewLayer } from '@/types/scheduler';
import { useScheduler } from '@/contexts/SchedulerContext';

interface SchedulerHeaderProps {
  activeLayers: ViewLayer[];
  onToggleLayer: (layer: ViewLayer) => void;
  showExternalShifts: boolean;
  onToggleExternalShifts: () => void;
}

export function SchedulerHeader({
  activeLayers,
  onToggleLayer,
  showExternalShifts,
  onToggleExternalShifts,
}: SchedulerHeaderProps) {
  const { advancedEditingMode, setAdvancedEditingMode, employees, shifts } = useScheduler();
  const isLayerActive = (layer: ViewLayer) => activeLayers.includes(layer);

  const handleExportExcel = () => {
    // Prepare data for Excel
    const days = Array.from({ length: 31 }, (_, i) => i + 1);
    
    // Header row
    const header = ['Darbinieks', ...days.map(d => d.toString())];
    
    // Data rows
    const data = employees.map(emp => {
      const row: (string | number)[] = [emp.name];
      days.forEach(day => {
        const dayShifts = shifts.filter(s => s.employeeId === emp.id && s.date === day);
        if (dayShifts.length > 0) {
          row.push(dayShifts.map(s => `${s.startTime}-${s.endTime}`).join(', '));
        } else {
          row.push('');
        }
      });
      return row;
    });

    // Create workbook
    const ws = XLSX.utils.aoa_to_sheet([header, ...data]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Plāns');
    
    // Download
    XLSX.writeFile(wb, 'plans.xlsx');
  };

  const layerOptions = [
    { key: 'timeIntervals' as ViewLayer, label: 'Laika intervāli' },
    { key: 'hours' as ViewLayer, label: 'Stundas' },
    { key: 'wishes' as ViewLayer, label: 'Vēlmes' },
    { key: 'external' as const, label: 'Darba laiki no citas struktūrvienības' },
  ];

  const handleLayerClick = (key: string) => {
    if (key === 'external') {
      onToggleExternalShifts();
    } else {
      onToggleLayer(key as ViewLayer);
    }
  };

  const isOptionActive = (key: string) => {
    if (key === 'external') {
      return showExternalShifts;
    }
    return isLayerActive(key as ViewLayer);
  };

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b bg-card">
      {/* Kreisā puse - filtri un darbinieku skaits */}
      <div className="flex items-center gap-2 flex-1">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <Filter className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Filtrēt darbiniekus</TooltipContent>
        </Tooltip>

        <div className="w-px h-6 bg-border mx-2" />

        <span className="text-sm text-muted-foreground">{employees.length} darbinieki</span>
      </div>

      {/* Labā puse - Rediģēšanas režīms, Slāņu izvēlne un kolonnu konfigurācija */}
      <div className="flex items-center gap-4 flex-1 justify-end">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className="h-9 w-9">
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Konfigurēt kolonnas</TooltipContent>
        </Tooltip>

        <div className="w-px h-6 bg-border" />
        {/* Editing mode toggle */}
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-muted/50">
                <MousePointer2 className="h-4 w-4 text-muted-foreground" />
                <Switch
                  id="editing-mode"
                  checked={advancedEditingMode}
                  onCheckedChange={setAdvancedEditingMode}
                />
                <Grid3X3 className="h-4 w-4 text-muted-foreground" />
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-xs">
              <p className="font-medium mb-1">
                {advancedEditingMode ? 'Paplašinātā rediģēšana' : 'Vienkāršā rediģēšana'}
              </p>
              <p className="text-xs text-muted-foreground">
                {advancedEditingMode 
                  ? 'Multi-atlase, kopēšana, pārvietošana (Ctrl+C/X/V), vilkšana' 
                  : 'Klikšķis atver rediģēšanas dialogu'}
              </p>
            </TooltipContent>
          </Tooltip>

          {/* Help popover for advanced editing */}
          {advancedEditingMode && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground">
                  <HelpCircle className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent align="end" className="w-80 p-0">
                <div className="p-4 border-b bg-muted/30">
                  <h4 className="font-semibold text-sm">Tastatūras saīsnes un iespējas</h4>
                </div>
                
                <div className="p-4 space-y-4">
                  {/* Cell Selection section */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <SquareMousePointer className="h-4 w-4 text-primary" />
                      Šūnu atlase
                    </div>
                    <ul className="text-xs text-muted-foreground space-y-1.5 ml-6">
                      <li><span className="font-medium text-foreground">Klikšķis</span> — atlasīt vienu šūnu</li>
                      <li><span className="font-medium text-foreground">Ctrl + klikšķis</span> — pievienot/noņemt no atlases</li>
                      <li><span className="font-medium text-foreground">Shift + klikšķis</span> — atlasīt diapazonu</li>
                      <li><span className="font-medium text-foreground">Vilkšana</span> — atlasīt vairākas šūnas</li>
                    </ul>
                  </div>

                  {/* Column/Row Selection section */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Grid3X3 className="h-4 w-4 text-primary" />
                      Kolonnu / rindu atlase
                    </div>
                    <ul className="text-xs text-muted-foreground space-y-1.5 ml-6">
                      <li><span className="font-medium text-foreground">Klikšķis uz dienas</span> — atlasīt visu kolonnu</li>
                      <li><span className="font-medium text-foreground">Klikšķis uz darbinieka</span> — atlasīt visu rindu</li>
                      <li><span className="font-medium text-foreground">Ctrl / Shift / Vilkšana</span> — vairākas kolonnas/rindas</li>
                    </ul>
                  </div>

                  {/* Keyboard shortcuts section */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Keyboard className="h-4 w-4 text-primary" />
                      Tastatūras saīsnes
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs ml-6">
                      <div className="flex items-center gap-2">
                        <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Ctrl+C</kbd>
                        <span className="text-muted-foreground">Kopēt</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Ctrl+X</kbd>
                        <span className="text-muted-foreground">Izgriezt</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Ctrl+V</kbd>
                        <span className="text-muted-foreground">Ielīmēt</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Delete</kbd>
                        <span className="text-muted-foreground">Dzēst</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <kbd className="px-1.5 py-0.5 bg-muted rounded text-[10px] font-mono">Esc</kbd>
                        <span className="text-muted-foreground">Noņemt atlasi</span>
                      </div>
                    </div>
                  </div>

                  {/* Mouse actions section */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Mouse className="h-4 w-4 text-primary" />
                      Peles darbības
                    </div>
                    <ul className="text-xs text-muted-foreground space-y-1.5 ml-6">
                      <li><span className="font-medium text-foreground">Dubultklikšķis</span> — rediģēt maiņu</li>
                      <li><span className="font-medium text-foreground">Labais klikšķis</span> — konteksta izvēlne</li>
                    </ul>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          )}
        </div>

        <div className="w-px h-6 bg-border" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
              <Layers className="h-4 w-4" />
              <span>Dati plānā</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72 p-2">
            {layerOptions.map((option) => (
              <DropdownMenuItem
                key={option.key}
                onClick={() => handleLayerClick(option.key)}
                onSelect={(e) => e.preventDefault()}
                className="flex items-center gap-3 cursor-pointer rounded-md px-3 py-2.5 hover:bg-muted/50"
              >
                <div className={`flex items-center justify-center w-5 h-5 rounded border-2 transition-colors ${
                  isOptionActive(option.key) 
                    ? 'bg-primary border-primary' 
                    : 'border-muted-foreground/30'
                }`}>
                  {isOptionActive(option.key) && (
                    <Check className="h-3.5 w-3.5 text-primary-foreground" />
                  )}
                </div>
                <span className="text-sm">{option.label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>


        <Tooltip>
          <TooltipTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-10 w-10 text-green-600 hover:text-green-700 hover:bg-green-50"
              onClick={handleExportExcel}
            >
              <FileSpreadsheet className="h-6 w-6" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Eksportēt uz Excel</TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
