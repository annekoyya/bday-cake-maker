interface StageIndicatorProps {
  currentStage: number;
  stages: string[];
}

export function StageIndicator({ currentStage, stages }: StageIndicatorProps) {
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      {stages.map((stage, i) => (
        <div key={stage} className="flex items-center gap-2">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-full border-3 font-display font-bold text-sm transition-all ${
              i <= currentStage
                ? "bg-primary text-primary-foreground border-primary scale-110"
                : "bg-muted text-muted-foreground border-border"
            }`}
          >
            {i < currentStage ? "✓" : i + 1}
          </div>
          <span
            className={`text-sm font-bold font-display hidden sm:inline ${
              i <= currentStage ? "text-foreground" : "text-muted-foreground"
            }`}
          >
            {stage}
          </span>
          {i < stages.length - 1 && (
            <div className={`w-8 h-1 rounded-full ${i < currentStage ? "bg-primary" : "bg-border"}`} />
          )}
        </div>
      ))}
    </div>
  );
}
