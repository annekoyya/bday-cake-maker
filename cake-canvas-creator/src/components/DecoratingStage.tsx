import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CakeScene } from "@/components/CakeScene";
import type { CakeConfig, ToppingId } from "@/lib/cake-types";
import { TOPPING_OPTIONS, FLAVOR_FROSTING } from "@/lib/cake-types";

interface DecoratingStageProps {
  config: CakeConfig;
  onChange: (config: CakeConfig) => void;
  onComplete: () => void;
}

const FROSTING_COLORS = [
  { label: "White", value: "#ffffff" },
  { label: "Pink", value: "#f8c8d8" },
  { label: "Chocolate", value: "#3b2517" },
  { label: "Mint", value: "#b8e6d0" },
  { label: "Lavender", value: "#d8b4fe" },
  { label: "Peach", value: "#fcd5b5" },
];

export function DecoratingStage({ config, onChange, onComplete }: DecoratingStageProps) {
  const [selectedTopping, setSelectedTopping] = useState<ToppingId | null>(null);

  const placeTopping = (position: [number, number, number]) => {
    if (!selectedTopping) return;
    const toppings = [...config.toppings, { id: selectedTopping, position }].slice(0, 10);
    onChange({ ...config, toppings });
    setSelectedTopping(null);
  };

  const removeTopping = (index: number) => {
    onChange({
      ...config,
      toppings: config.toppings.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="max-w-4xl mx-auto grid lg:grid-cols-2 gap-6">
      {/* 3D Preview */}
      <div className="kawaii-card p-4">
        <CakeScene
          config={config}
          className="w-full h-[350px] sm:h-[400px] rounded-xl overflow-hidden"
          selectedTopping={selectedTopping ?? undefined}
          onPlaceTopping={placeTopping}
        />
        <p className="text-center text-sm text-muted-foreground mt-2 font-display">
          🖱️ Drag to rotate • Scroll to zoom • Click the cake to place toppings
        </p>
      </div>

      {/* Controls */}
      <div className="kawaii-card p-6 space-y-6 overflow-y-auto max-h-[520px]">
        {/* Layers */}
        <div>
          <h3 className="font-display font-bold text-foreground mb-3">🍰 Layers</h3>
          <div className="flex gap-2">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                onClick={() => onChange({ ...config, layers: n })}
                className={`flex-1 py-3 rounded-xl border-3 font-bold font-display transition-all ${
                  config.layers === n
                    ? "border-primary bg-accent text-accent-foreground"
                    : "border-border bg-card text-foreground hover:border-primary/50"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Frosting Color */}
        <div>
          <h3 className="font-display font-bold text-foreground mb-3">🎨 Frosting</h3>
          <div className="flex gap-2 flex-wrap">
            {FROSTING_COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => onChange({ ...config, frostingColor: c.value })}
                className={`w-10 h-10 rounded-full border-3 transition-all hover:scale-110 ${
                  config.frostingColor === c.value ? "border-primary scale-110 ring-2 ring-primary/30" : "border-border"
                }`}
                style={{ backgroundColor: c.value }}
                title={c.label}
              />
            ))}
          </div>
        </div>

        {/* Toppings */}
        <div>
          <h3 className="font-display font-bold text-foreground mb-3">✨ Toppings</h3>
          <div className="grid grid-cols-3 gap-2">
            {TOPPING_OPTIONS.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTopping(selectedTopping === t.id ? null : t.id)}
                className={`p-3 rounded-xl border-3 text-center transition-all hover:scale-105 ${
                  selectedTopping === t.id
                    ? "border-primary bg-accent"
                    : "border-border bg-card hover:border-primary/50"
                }`}
              >
                <div className="text-2xl">{t.emoji}</div>
                <div className="text-xs font-bold font-display mt-1">{t.label}</div>
              </button>
            ))}
          </div>
          {selectedTopping ? (
            <div className="mt-3 rounded-2xl border-2 border-primary bg-primary/10 p-3 text-sm text-foreground">
              <p className="font-bold">{TOPPING_OPTIONS.find((t) => t.id === selectedTopping)?.label} selected</p>
              <p className="text-muted-foreground">Click on the cake to place it. Click the same topping again to cancel.</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">Select a topping, then click the cake to place it anywhere on the top layer.</p>
          )}

          {config.toppings.length > 0 && (
            <div className="mt-4">
              <h4 className="font-display font-bold text-foreground mb-2">Placed Toppings</h4>
              <div className="flex flex-wrap gap-2">
                {config.toppings.map((topping, index) => (
                  <button
                    key={`${topping.id}-${index}`}
                    onClick={() => removeTopping(index)}
                    className="rounded-2xl border border-border bg-card px-3 py-2 text-xs font-display transition hover:border-primary"
                  >
                    {TOPPING_OPTIONS.find((t) => t.id === topping.id)?.label ?? topping.id} × Remove
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Message */}
        <div>
          <h3 className="font-display font-bold text-foreground mb-3">💬 Cake Message</h3>
          <input
            type="text"
            maxLength={20}
            placeholder="Happy Birthday!"
            value={config.message}
            onChange={(e) => onChange({ ...config, message: e.target.value })}
            className="w-full p-3 rounded-xl border-3 border-border bg-card font-display text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
          />
        </div>

        <Button variant="kawaii" size="lg" onClick={onComplete} className="w-full text-lg">
          Add Greeting! 🎁
        </Button>
      </div>
    </div>
  );
}
