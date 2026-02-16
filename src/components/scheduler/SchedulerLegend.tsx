export function SchedulerLegend() {
  return (
    <div className="flex items-center gap-6 px-6 py-3 border-t bg-card">
      <span className="text-xs text-muted-foreground font-medium">Leģenda:</span>
      
      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded shift-standard" />
        <span className="text-xs text-muted-foreground">Parastā maiņa</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded shift-external" />
        <span className="text-xs text-muted-foreground">Ārējā maiņa</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded shift-wish" />
        <span className="text-xs text-muted-foreground">Pieejamības vēlme</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded bg-scheduler-today-bg border border-primary/30" />
        <span className="text-xs text-muted-foreground">Šodiena</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="w-4 h-4 rounded bg-scheduler-weekend-bg border border-border" />
        <span className="text-xs text-muted-foreground">Nedēļas nogale</span>
      </div>
    </div>
  );
}
