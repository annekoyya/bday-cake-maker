import { useState, useCallback, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, Html } from "@react-three/drei";
import * as THREE from "three";
import { Button } from "@/components/ui/button";
import type { Flavor, BakeResult } from "@/lib/cake-types";
import { FLAVOR_COLORS, FLAVOR_EMOJIS } from "@/lib/cake-types";

interface CookingStageProps {
  onComplete: (flavor: Flavor, bakeResult: BakeResult) => void;
}

type CookingPhase = "flavor" | "mixing" | "baking" | "result";

type Ingredient = {
  id: "flour" | "egg" | "butter" | "sugar";
  label: string;
  color: string;
  position: [number, number, number];
  added: boolean;
};

const INGREDIENTS: Omit<Ingredient, "added">[] = [
  { id: "flour", label: "Flour", color: "#f0e3b6", position: [-1.4, 0.25, 0] },
  { id: "egg", label: "Egg", color: "#f7dc8f", position: [-0.6, 0.25, 1.1] },
  { id: "sugar", label: "Sugar", color: "#ffffff", position: [1.2, 0.25, 0.6] },
  { id: "butter", label: "Butter", color: "#ffe37f", position: [1.3, 0.25, -0.8] },
];

function MixingScene({
  flavor,
  ingredients,
  onIngredientClick,
  onStir,
}: {
  flavor: Flavor;
  ingredients: Ingredient[];
  onIngredientClick: (id: Ingredient["id"]) => void;
  onStir: () => void;
}) {
  const spoonRef = useRef<THREE.Mesh>(null);
  useFrame((state, delta) => {
    if (spoonRef.current) {
      spoonRef.current.rotation.y += delta * 1.8;
    }
  });

  const batterColor = flavor === "chocolate" ? "#7b4a3c" : flavor === "strawberry" ? "#f4b6c2" : "#f7e7b9";

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[5, 5, 5]} intensity={1.2} />
      <pointLight position={[-3, 2, -2]} intensity={0.5} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.3, 0]} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial color="#f7f0e2" />
      </mesh>

      <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.3, 1.4, 0.3, 64, 1, true]} />
        <meshStandardMaterial color="#d9c1a0" roughness={0.65} metalness={0.2} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[0, 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]}> 
        <cylinderGeometry args={[1.15, 1.15, 0.2, 64]} />
        <meshStandardMaterial color={batterColor} roughness={0.5} metalness={0.1} />
      </mesh>

      <mesh ref={spoonRef} position={[0.9, 0.35, 0]} rotation={[0, Math.PI / 6, -Math.PI / 6]} onClick={onStir} castShadow>
        <boxGeometry args={[0.08, 0.08, 1.2]} />
        <meshStandardMaterial color="#a87f54" />
        <mesh position={[0, 0, -0.62]}>
          <sphereGeometry args={[0.18, 20, 20]} />
          <meshStandardMaterial color="#f5d8b7" />
        </mesh>
      </mesh>

      {ingredients.map((ingredient) => (
        <mesh
          key={ingredient.id}
          position={ingredient.position}
          onClick={() => !ingredient.added && onIngredientClick(ingredient.id)}
          scale={ingredient.added ? 0.9 : 1}
          castShadow
        >
          <sphereGeometry args={[0.15, 16, 16]} />
          <meshStandardMaterial
            color={ingredient.added ? "#90ee90" : ingredient.color}
            opacity={ingredient.added ? 0.7 : 1}
            transparent
          />
          <Html center distanceFactor={7} wrapperClass="pointer-events-none">
            <div className="text-xs text-white font-bold drop-shadow-lg">{ingredient.label}</div>
          </Html>
        </mesh>
      ))}

      <OrbitControls enablePan={false} maxPolarAngle={Math.PI / 2.3} minPolarAngle={0.8} />
      <Environment preset="sunset" />
    </>
  );
}

export function CookingStage({ onComplete }: CookingStageProps) {
  const [phase, setPhase] = useState<CookingPhase>("flavor");
  const [flavor, setFlavor] = useState<Flavor>("vanilla");
  const [mixProgress, setMixProgress] = useState(0);
  const [bakeTime, setBakeTime] = useState(0);
  const [baking, setBaking] = useState(false);
  const [bakeResult, setBakeResult] = useState<BakeResult | null>(null);
  const [bakeInterval, setBakeIntervalId] = useState<ReturnType<typeof setInterval> | null>(null);
  const [ingredients, setIngredients] = useState<Ingredient[]>(
    INGREDIENTS.map((item) => ({ ...item, added: false }))
  );

  const addIngredient = useCallback((id: Ingredient["id"]) => {
    setIngredients((current) =>
      current.map((ingredient) =>
        ingredient.id === id ? { ...ingredient, added: true } : ingredient
      )
    );
    setMixProgress((p) => Math.min(100, p + 15));
  }, []);

  const handleIngredientClick = useCallback(
    (id: Ingredient["id"]) => {
      addIngredient(id);
    },
    [addIngredient]
  );

  const handleMix = useCallback(() => {
    setMixProgress((p) => {
      const next = Math.min(p + 8 + Math.random() * 5, 100);
      if (next >= 100) {
        setTimeout(() => setPhase("baking"), 500);
      }
      return next;
    });
  }, []);




  const startBaking = () => {
    setBaking(true);
    setBakeTime(0);
    const id = setInterval(() => {
      setBakeTime((t) => {
        const next = t + 1;
        if (next >= 100) {
          clearInterval(id);
          setBaking(false);
          setBakeResult("burnt");
          setPhase("result");
        }
        return next;
      });
    }, 80);
    setBakeIntervalId(id);
  };

  const stopBaking = () => {
    if (bakeInterval) clearInterval(bakeInterval);
    setBaking(false);
    let result: BakeResult;
    if (bakeTime < 30) result = "undercooked";
    else if (bakeTime <= 70) result = "perfect";
    else result = "burnt";
    setBakeResult(result);
    setPhase("result");
  };

  const getBakeColor = () => {
    if (bakeTime < 30) return FLAVOR_COLORS[flavor] + "80";
    if (bakeTime <= 70) return FLAVOR_COLORS[flavor];
    return "#2a1a0a";
  };

  const getBakeZoneLabel = () => {
    if (bakeTime < 30) return "Raw 🥚";
    if (bakeTime <= 70) return "Perfect! 🎯";
    return "Burning! 🔥";
  };

  return (
    <div className="kawaii-card p-6 sm:p-8 max-w-lg mx-auto">
      {phase === "flavor" && (
        <div className="text-center space-y-6">
          <h2 className="text-2xl font-display font-extrabold text-foreground">Choose Your Flavor</h2>
          <p className="text-muted-foreground">What kind of cake shall we bake?</p>
          <div className="grid grid-cols-3 gap-3">
            {(["chocolate", "vanilla", "strawberry"] as Flavor[]).map((f) => (
              <button
                key={f}
                onClick={() => setFlavor(f)}
                className={`p-4 rounded-2xl border-3 transition-all hover:scale-105 ${
                  flavor === f
                    ? "border-primary bg-accent scale-105 shadow-lg"
                    : "border-border bg-card hover:border-primary/50"
                }`}
              >
                <div className="text-3xl mb-2">{FLAVOR_EMOJIS[f]}</div>
                <div
                  className="w-8 h-8 rounded-full mx-auto mb-2 border-2 border-border"
                  style={{ backgroundColor: FLAVOR_COLORS[f] }}
                />
                <div className="text-sm font-bold capitalize font-display">{f}</div>
              </button>
            ))}
          </div>
          <Button variant="kawaii" size="lg" onClick={() => setPhase("mixing")} className="w-full text-lg">
            Start Mixing! 🥄
          </Button>
        </div>
      )}

      {phase === "mixing" && (
        <div className="text-center space-y-6">
          <h2 className="text-2xl font-display font-extrabold">Mix the Batter!</h2>
          <p className="text-muted-foreground">Click ingredients and stir the spoon to mix your {flavor} batter</p>
          <div className="rounded-3xl overflow-hidden border-2 border-border h-[420px]">
            <Canvas camera={{ position: [0, 2.5, 4], fov: 45 }}>
              <MixingScene
                flavor={flavor}
                ingredients={ingredients}
                onIngredientClick={handleIngredientClick}
                onStir={handleMix}
              />
            </Canvas>
          </div>

          <div className="grid grid-cols-2 gap-3 text-left text-sm">
            {ingredients.map((ingredient) => (
              <div
                key={ingredient.id}
                className={`rounded-2xl border-2 p-3 ${ingredient.added ? "border-primary bg-primary/10" : "border-border bg-card"}`}
              >
                <div className="font-bold capitalize">{ingredient.label}</div>
                <div className="text-muted-foreground">{ingredient.added ? "Added" : "Tap in the bowl"}</div>
              </div>
            ))}
          </div>

          <div className="w-full h-6 bg-muted rounded-full overflow-hidden border-2 border-border">
            <div className="progress-bar-fill h-full" style={{ width: `${mixProgress}%` }} />
          </div>
          <p className="text-sm font-bold font-display">
            {mixProgress < 100 ? `${Math.round(mixProgress)}% mixed` : "✨ Perfectly mixed!"}
          </p>
          {mixProgress < 100 && (
            <Button variant="kawaii" size="lg" onClick={handleMix} className="w-full text-lg">
              Stir the Spoon! 🥄
            </Button>
          )}
        </div>
      )}

      {phase === "baking" && (
        <div className="text-center space-y-6">
          <h2 className="text-2xl font-display font-extrabold">Bake Your Cake!</h2>
          <p className="text-muted-foreground">Stop at the right time for a perfect bake!</p>
          <div className="relative w-48 h-48 mx-auto">
            <div
              className="w-full h-full rounded-full border-4 border-border flex items-center justify-center transition-colors"
              style={{ backgroundColor: getBakeColor() }}
            >
              <span className="text-5xl">{bakeTime < 30 ? "🥚" : bakeTime <= 70 ? "🎂" : "💨"}</span>
            </div>
          </div>
          <div className="w-full h-4 bg-muted rounded-full overflow-hidden border-2 border-border relative">
            <div
              className="absolute left-[30%] right-[30%] top-0 bottom-0 bg-cake-mint/30"
            />
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${bakeTime}%`,
                backgroundColor: bakeTime < 30 ? "oklch(0.7 0.1 200)" : bakeTime <= 70 ? "oklch(0.7 0.15 140)" : "oklch(0.5 0.2 30)",
              }}
            />
          </div>
          <p className="font-bold font-display text-lg">{getBakeZoneLabel()}</p>
          {!baking ? (
            <Button variant="kawaii" size="lg" onClick={startBaking} className="w-full text-lg">
              Start Baking! 🔥
            </Button>
          ) : (
            <Button variant="kawaii" size="lg" onClick={stopBaking} className="w-full text-lg animate-pulse">
              Stop! Take it out! 🧤
            </Button>
          )}
        </div>
      )}

      {phase === "result" && bakeResult && (
        <div className="text-center space-y-6">
          <div className="text-7xl">
            {bakeResult === "perfect" ? "🎂" : bakeResult === "undercooked" ? "🥚" : "💨"}
          </div>
          <h2 className="text-2xl font-display font-extrabold">
            {bakeResult === "perfect" && "Perfect Bake! ✨"}
            {bakeResult === "undercooked" && "A Bit Undercooked..."}
            {bakeResult === "burnt" && "Oops, Burnt! 😅"}
          </h2>
          <p className="text-muted-foreground">
            {bakeResult === "perfect" && "Your cake came out beautifully!"}
            {bakeResult === "undercooked" && "It's a bit wobbly, but still delicious!"}
            {bakeResult === "burnt" && "A little crispy, but it adds character!"}
          </p>
          <Button
            variant="kawaii"
            size="lg"
            onClick={() => onComplete(flavor, bakeResult)}
            className="w-full text-lg"
          >
            Decorate Your Cake! 🎨
          </Button>
        </div>
      )}
    </div>
  );
}
