import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { CellCoordinate } from '@/types/scheduler';
import { useScheduler } from '@/contexts/SchedulerContext';

interface BulkAddDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  targetCells: CellCoordinate[];
}

export function BulkAddDialog({ open, onOpenChange, targetCells }: BulkAddDialogProps) {
  const { addShiftToMultipleCells, clearSelection } = useScheduler();
  
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('16:00');
  const [isExternal, setIsExternal] = useState(false);
  const [externalDepartment, setExternalDepartment] = useState('');
  const [breakMinutes, setBreakMinutes] = useState(0);

  const calculateHours = (start: string, end: string, breakMins: number) => {
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    let totalMinutes = (endH * 60 + endM) - (startH * 60 + startM);
    if (totalMinutes < 0) totalMinutes += 24 * 60;
    return Math.max(0, (totalMinutes - breakMins) / 60);
  };

  const hours = calculateHours(startTime, endTime, breakMinutes);

  const handleSave = () => {
    addShiftToMultipleCells(
      {
        startTime,
        endTime,
        hours: Number(hours.toFixed(2)),
        isExternal,
        externalDepartment: isExternal ? externalDepartment : undefined,
        breakMinutes: breakMinutes > 0 ? breakMinutes : undefined
      },
      targetCells
    );
    clearSelection();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle>Pievienot maiņu vairākām šūnām</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Tiks pievienota {targetCells.length} {targetCells.length === 1 ? 'šūnai' : 'šūnām'}
          </p>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="bulkStartTime">Sākums</Label>
              <Input
                id="bulkStartTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bulkEndTime">Beigas</Label>
              <Input
                id="bulkEndTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>
          
          <div className="bg-muted/50 p-3 rounded-md">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Darba stundas</span>
              <span className="font-medium">{hours.toFixed(1)}h</span>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="bulkBreak">Pārtraukums (minūtes)</Label>
            <Input
              id="bulkBreak"
              type="number"
              min={0}
              max={120}
              step={5}
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(Number(e.target.value))}
            />
          </div>
          
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="bulkExternal">Ārējā maiņa</Label>
              <p className="text-xs text-muted-foreground">
                Maiņa citā nodaļā
              </p>
            </div>
            <Switch
              id="bulkExternal"
              checked={isExternal}
              onCheckedChange={setIsExternal}
            />
          </div>
          
          {isExternal && (
            <div className="space-y-2">
              <Label htmlFor="bulkDept">Nodaļa</Label>
              <Input
                id="bulkDept"
                placeholder="Piemēram: Intensīvā terapija"
                value={externalDepartment}
                onChange={(e) => setExternalDepartment(e.target.value)}
              />
            </div>
          )}
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Atcelt
          </Button>
          <Button onClick={handleSave}>
            Pievienot {targetCells.length} maiņas
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
