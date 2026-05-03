import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { CakeScene } from "@/components/CakeScene";
import { decodeCakeConfig, defaultCakeConfig } from "@/lib/cake-types";
import type { CakeConfig } from "@/lib/cake-types";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/view")({
  component: ViewCake,
  head: () => ({
    meta: [
      { title: "You received a cake! 🎂" },
      { name: "description", content: "Someone made you a special 3D cake! Open to view your personalized greeting." },
    ],
  }),
});

function ViewCake() {
  const [config, setConfig] = useState<CakeConfig | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const encoded = params.get("cake");
    if (encoded) {
      const decoded = decodeCakeConfig(encoded);
      setConfig(decoded ?? defaultCakeConfig);
    }
  }, []);

  if (!config) {
    return (
      <div className="min-h-screen bg-checkered flex items-center justify-center">
        <div className="kawaii-card p-8 text-center">
          <div className="text-5xl mb-4">🎂</div>
          <h1 className="text-2xl font-display font-extrabold text-foreground">No cake found!</h1>
          <p className="text-muted-foreground mt-2">This link doesn't have a cake attached.</p>
          <Link to="/">
            <Button variant="kawaii" className="mt-4">Make Your Own! 🎨</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-checkered flex items-center justify-center p-4">
      <div className="max-w-lg w-full space-y-6">
        {!revealed ? (
          <div className="kawaii-card p-8 text-center space-y-6">
            <div className="text-7xl" style={{ animation: "float 2s ease-in-out infinite" }}>🎁</div>
            <h1 className="text-3xl font-display font-extrabold text-foreground">
              {config.recipientName ? `Hey ${config.recipientName}!` : "You got a cake!"}
            </h1>
            <p className="text-muted-foreground font-display">
              {config.senderName ? `${config.senderName} baked something special for you!` : "Someone baked something special for you!"}
            </p>
            <Button variant="kawaii" size="lg" onClick={() => setRevealed(true)} className="text-lg">
              Open Your Gift! 🎉
            </Button>
          </div>
        ) : (
          <>
            <div className="kawaii-card p-4">
              <CakeScene config={config} className="w-full h-[350px] rounded-xl overflow-hidden" />
            </div>
            {config.message && (
              <div className="kawaii-card p-6 text-center">
                <p className="text-lg font-display font-bold text-foreground">💌 {config.message}</p>
                {config.senderName && (
                  <p className="text-muted-foreground mt-2 font-display">— {config.senderName}</p>
                )}
              </div>
            )}
            <div className="text-center">
              <Link to="/">
                <Button variant="kawaii-secondary" size="lg">Make Your Own Cake! 🎂</Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
