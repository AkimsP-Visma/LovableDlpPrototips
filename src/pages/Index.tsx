import { useState, useCallback, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Settings, Pencil } from 'lucide-react';
import { SchedulerHeader } from '@/components/scheduler/SchedulerHeader';
import { EmployeeSidebar } from '@/components/scheduler/EmployeeSidebar';
import { SchedulerGrid } from '@/components/scheduler/SchedulerGrid';
import { SchedulerLegend } from '@/components/scheduler/SchedulerLegend';
import { SelectionToolbar } from '@/components/scheduler/SelectionToolbar';
import { DeleteConfirmDialog } from '@/components/scheduler/DeleteConfirmDialog';
import { ViewLayer } from '@/types/scheduler';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SchedulerProvider, useScheduler } from '@/contexts/SchedulerContext';

const ROW_HEIGHT = 72;
const MAX_ACTIVE_LAYERS = 2;

function SchedulerContent() {
  const { employees, pendingDelete, setPendingDelete, confirmDelete } = useScheduler();
  const [currentMonth] = useState(new Date(2026, 0, 1)); // January 2026
  const [activeLayers, setActiveLayers] = useState<ViewLayer[]>(['timeIntervals', 'wishes']);
  const [showExternalShifts, setShowExternalShifts] = useState(true);
  const [planName, setPlanName] = useState('Janvāris 2026');
  const [isEditingName, setIsEditingName] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditingName && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditingName]);

  const handleNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === 'Escape') {
      setIsEditingName(false);
    }
  };

  const handleToggleLayer = useCallback((layer: ViewLayer) => {
    setActiveLayers((prev) => {
      if (prev.includes(layer)) {
        return prev.filter((l) => l !== layer);
      }
      if (prev.length >= MAX_ACTIVE_LAYERS) {
        return [prev[1], layer];
      }
      return [...prev, layer];
    });
  }, []);

  const handleToggleExternalShifts = useCallback(() => {
    setShowExternalShifts((prev) => !prev);
  }, []);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      {/* Top Navigation */}
      <div className="flex items-center justify-between border-b px-4 py-2 bg-card">
        <h1 className="text-lg font-semibold">Darba laika plānošana</h1>
        <div className="flex items-center gap-3">
          {/* Plāna nosaukums */}
          {isEditingName ? (
            <Input
              ref={inputRef}
              value={planName}
              onChange={(e) => setPlanName(e.target.value)}
              onBlur={() => setIsEditingName(false)}
              onKeyDown={handleNameKeyDown}
              className="h-8 w-48 text-sm font-semibold"
            />
          ) : (
            <button
              onClick={() => setIsEditingName(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-muted/50 transition-colors"
            >
              <span className="text-sm font-semibold">{planName}</span>
              <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          )}
          <Button variant="outline" size="icon" className="h-9 w-9" asChild>
            <Link to="/configuration">
              <Settings className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Header Toolbar */}
      <SchedulerHeader
        activeLayers={activeLayers}
        onToggleLayer={handleToggleLayer}
        showExternalShifts={showExternalShifts}
        onToggleExternalShifts={handleToggleExternalShifts}
      />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sticky Employee Sidebar */}
        <EmployeeSidebar employees={employees} rowHeight={ROW_HEIGHT} />

        {/* Scrollable Grid */}
        <SchedulerGrid
          currentMonth={currentMonth}
          employees={employees}
          activeLayers={activeLayers}
          showExternalShifts={showExternalShifts}
          rowHeight={ROW_HEIGHT}
        />
      </div>

      {/* Legend */}
      <SchedulerLegend />
      
      {/* Selection Toolbar */}
      <SelectionToolbar />
      
      {/* Global Delete Confirmation Dialog (for keyboard shortcuts) */}
      <DeleteConfirmDialog
        open={!!pendingDelete}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        shiftsCount={pendingDelete?.shiftsCount ?? 0}
        wishesCount={pendingDelete?.wishesCount ?? 0}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

// Main Index component with SchedulerProvider wrapper
export default function Index() {
  return (
    <SchedulerProvider>
      <SchedulerContent />
    </SchedulerProvider>
  );
}
