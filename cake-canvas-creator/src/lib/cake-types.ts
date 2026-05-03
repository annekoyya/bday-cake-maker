export type Flavor = "chocolate" | "vanilla" | "strawberry";
export type BakeResult = "undercooked" | "perfect" | "burnt";

export type ToppingId = "strawberry" | "cherries" | "candle" | "macaron" | "chocolate";

export interface CakeTopping {
  id: ToppingId;
  position: [number, number, number];
}

export interface CakeConfig {
  flavor: Flavor;
  bakeResult: BakeResult;
  layers: number;
  frostingColor: string;
  toppings: CakeTopping[];
  message: string;
  senderName: string;
  recipientName: string;
}

export const FLAVOR_COLORS: Record<Flavor, string> = {
  chocolate: "#5a3825",
  vanilla: "#f5e6c8",
  strawberry: "#e8a0b4",
};

export const FLAVOR_FROSTING: Record<Flavor, string> = {
  chocolate: "#3b2517",
  vanilla: "#fff5e1",
  strawberry: "#f8c8d8",
};

export const FLAVOR_EMOJIS: Record<Flavor, string> = {
  chocolate: "🍫",
  vanilla: "🍦",
  strawberry: "🍓",
};

export const TOPPING_OPTIONS = [
  { id: "strawberry", label: "Strawberry", emoji: "🍓", model: "/models/strawberry.glb" },
  { id: "cherries", label: "Cherries", emoji: "🍒", model: "/models/cherries.glb" },
  { id: "candle", label: "Candle", emoji: "🕯️", model: "/models/birthday_candle.glb" },
  { id: "macaron", label: "Macaron", emoji: "🧁", model: "/models/macaron.glb" },
  { id: "chocolate", label: "Chocolate", emoji: "🍫", model: "/models/chocolate.glb" },
] as const;

export const defaultCakeConfig: CakeConfig = {
  flavor: "vanilla",
  bakeResult: "perfect",
  layers: 2,
  frostingColor: "#fff5e1",
  toppings: [],
  message: "",
  senderName: "",
  recipientName: "",
};

function normalizeToppings(toppings: unknown): CakeTopping[] {
  if (!Array.isArray(toppings)) return [];

  if (toppings.every(
    (item): item is CakeTopping =>
      typeof item === "object" && item !== null &&
      "id" in item &&
      typeof (item as any).id === "string" &&
      Array.isArray((item as any).position) &&
      (item as any).position.length === 3
  )) {
    return toppings as CakeTopping[];
  }

  if (toppings.every((item): item is string => typeof item === "string")) {
    return toppings.map((id, index) => {
      const angle = (index / Math.max(toppings.length, 1)) * Math.PI * 2;
      const radius = 0.65;
      return {
        id: id as ToppingId,
        position: [Math.cos(angle) * radius, 1.1, Math.sin(angle) * radius],
      };
    });
  }

  return [];
}

export function encodeCakeConfig(config: CakeConfig): string {
  return btoa(JSON.stringify(config));
}

export function decodeCakeConfig(encoded: string): CakeConfig | null {
  try {
    const parsed = JSON.parse(atob(encoded));
    return {
      flavor: parsed.flavor ?? defaultCakeConfig.flavor,
      bakeResult: parsed.bakeResult ?? defaultCakeConfig.bakeResult,
      layers: typeof parsed.layers === "number" ? parsed.layers : defaultCakeConfig.layers,
      frostingColor: parsed.frostingColor ?? defaultCakeConfig.frostingColor,
      toppings: normalizeToppings(parsed.toppings),
      message: parsed.message ?? defaultCakeConfig.message,
      senderName: parsed.senderName ?? defaultCakeConfig.senderName,
      recipientName: parsed.recipientName ?? defaultCakeConfig.recipientName,
    };
  } catch {
    return null;
  }
}
