import { useState, useEffect } from 'react';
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
import { Textarea } from '@/components/ui/textarea';
import { Shift, CellCoordinate, Employee } from '@/types/scheduler';
import { useScheduler } from '@/contexts/SchedulerContext';
import { Trash2 } from 'lucide-react';

interface ShiftEditDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  coordinate: CellCoordinate | null;
  existingShift?: Shift;
  employee?: Employee;
}

export function ShiftEditDialog({ 
  open, 
  onOpenChange, 
  coordinate,
  existingShift,
  employee
}: ShiftEditDialogProps) {
  const { addShift, updateShift, deleteShift } = useScheduler();
  
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('16:00');
  const [isExternal, setIsExternal] = useState(false);
  const [externalDepartment, setExternalDepartment] = useState('');
  const [notes, setNotes] = useState('');
  const [breakMinutes, setBreakMinutes] = useState(0);

  // Calculate hours
  const calculateHours = (start: string, end: string, breakMins: number) => {
    const [startH, startM] = start.split(':').map(Number);
    const [endH, endM] = end.split(':').map(Number);
    let totalMinutes = (endH * 60 + endM) - (startH * 60 + startM);
    if (totalMinutes < 0) totalMinutes += 24 * 60; // Overnight shift
    return Math.max(0, (totalMinutes - breakMins) / 60);
  };

  const hours = calculateHours(startTime, endTime, breakMinutes);

  // Reset form when dialog opens with existing shift
  useEffect(() => {
    if (open) {
      if (existingShift) {
        setStartTime(existingShift.startTime);
        setEndTime(existingShift.endTime);
        setIsExternal(existingShift.isExternal);
        setExternalDepartment(existingShift.externalDepartment || '');
        setNotes(existingShift.notes || '');
        setBreakMinutes(existingShift.breakMinutes || 0);
      } else {
        // Default values for new shift
        setStartTime('08:00');
        setEndTime('16:00');
        setIsExternal(false);
        setExternalDepartment('');
        setNotes('');
        setBreakMinutes(0);
      }
    }
  }, [open, existingShift]);

  const handleSave = () => {
    if (!coordinate) return;
    
    const shiftData = {
      employeeId: coordinate.employeeId,
      date: coordinate.day,
      startTime,
      endTime,
      hours: Number(hours.toFixed(2)),
      isExternal,
      externalDepartment: isExternal ? externalDepartment : undefined,
      notes: notes || undefined,
      breakMinutes: breakMinutes > 0 ? breakMinutes : undefined
    };
    
    if (existingShift) {
      updateShift(existingShift.id, shiftData);
    } else {
      addShift(shiftData);
    }
    
    onOpenChange(false);
  };

  const handleDelete = () => {
    if (existingShift) {
      deleteShift(existingShift.id);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {existingShift ? 'Rediģēt maiņu' : 'Pievienot maiņu'}
          </DialogTitle>
          {employee && coordinate && (
            <p className="text-sm text-muted-foreground">
              {employee.name} • {coordinate.day}. datums
            </p>
          )}
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          {/* Time inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startTime">Sākums</Label>
              <Input
                id="startTime"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endTime">Beigas</Label>
              <Input
                id="endTime"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>
          
          {/* Hours display */}
          <div className="bg-muted/50 p-3 rounded-md">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">Darba stundas</span>
              <span className="font-medium">{hours.toFixed(1)}h</span>
            </div>
          </div>
          
          {/* Break time */}
          <div className="space-y-2">
            <Label htmlFor="breakMinutes">Pārtraukums (minūtes)</Label>
            <Input
              id="breakMinutes"
              type="number"
              min={0}
              max={120}
              step={5}
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(Number(e.target.value))}
            />
          </div>
          
          {/* External shift toggle */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="external">Ārējā maiņa</Label>
              <p className="text-xs text-muted-foreground">
                Maiņa citā nodaļā
              </p>
            </div>
            <Switch
              id="external"
              checked={isExternal}
              onCheckedChange={setIsExternal}
            />
          </div>
          
          {/* External department */}
          {isExternal && (
            <div className="space-y-2">
              <Label htmlFor="externalDept">Nodaļa</Label>
              <Input
                id="externalDept"
                placeholder="Piemēram: Intensīvā terapija"
                value={externalDepartment}
                onChange={(e) => setExternalDepartment(e.target.value)}
              />
            </div>
          )}
          
          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Piezīmes</Label>
            <Textarea
              id="notes"
              placeholder="Papildu informācija par maiņu..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>
        </div>
        
        <DialogFooter className="flex justify-between">
          {existingShift && (
            <Button variant="destructive" onClick={handleDelete} className="mr-auto">
              <Trash2 className="h-4 w-4 mr-2" />
              Dzēst
            </Button>
          )}
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Atcelt
            </Button>
            <Button onClick={handleSave}>
              {existingShift ? 'Saglabāt' : 'Pievienot'}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
