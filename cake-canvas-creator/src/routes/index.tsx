import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { StageIndicator } from "@/components/StageIndicator";
import { CookingStage } from "@/components/CookingStage";
import { DecoratingStage } from "@/components/DecoratingStage";
import { SharingStage } from "@/components/SharingStage";
import type { Flavor, BakeResult, CakeConfig } from "@/lib/cake-types";
import { defaultCakeConfig, FLAVOR_FROSTING } from "@/lib/cake-types";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "3D Cake Maker — Bake, Decorate & Share!" },
      { name: "description", content: "Create a beautiful 3D cake, decorate it with toppings, and send it as a digital greeting to someone special." },
    ],
  }),
});

const STAGES = ["Bake", "Decorate", "Share"];

function Index() {
  const [stage, setStage] = useState(0);
  const [config, setConfig] = useState<CakeConfig>(defaultCakeConfig);

  const handleCookingComplete = (flavor: Flavor, bakeResult: BakeResult) => {
    setConfig((c) => ({
      ...c,
      flavor,
      bakeResult,
      frostingColor: FLAVOR_FROSTING[flavor],
    }));
    setStage(1);
  };

  return (
    <div className="min-h-screen bg-checkered">
      <div className="max-w-5xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl sm:text-5xl font-display font-extrabold text-foreground">
            🎂 Cake Maker
          </h1>
          <p className="text-muted-foreground font-display mt-1">Bake • Decorate • Share</p>
        </div>

        <StageIndicator currentStage={stage} stages={STAGES} />

        <div className="mt-6">
          {stage === 0 && <CookingStage onComplete={handleCookingComplete} />}
          {stage === 1 && (
            <DecoratingStage
              config={config}
              onChange={setConfig}
              onComplete={() => setStage(2)}
            />
          )}
          {stage === 2 && <SharingStage config={config} onChange={setConfig} />}
        </div>
      </div>
    </div>
  );
}
