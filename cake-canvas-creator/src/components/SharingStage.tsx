import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CakeScene } from "@/components/CakeScene";
import type { CakeConfig } from "@/lib/cake-types";
import { encodeCakeConfig } from "@/lib/cake-types";

interface SharingStageProps {
  config: CakeConfig;
  onChange: (config: CakeConfig) => void;
}

export function SharingStage({ config, onChange }: SharingStageProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== "undefined"
    ? `${window.location.origin}/view?cake=${encodeCakeConfig(config)}`
    : "";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="kawaii-card p-6 text-center space-y-4">
        <h2 className="text-2xl font-display font-extrabold text-foreground">🎁 Send Your Cake!</h2>
        <p className="text-muted-foreground">Add a personal touch before sharing</p>
      </div>

      <div className="kawaii-card p-4">
        <CakeScene config={config} className="w-full h-[300px] rounded-xl overflow-hidden" />
      </div>

      <div className="kawaii-card p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-display font-bold mb-2 text-foreground">From</label>
            <input
              type="text"
              placeholder="Your name"
              value={config.senderName}
              onChange={(e) => onChange({ ...config, senderName: e.target.value })}
              className="w-full p-3 rounded-xl border-3 border-border bg-card font-display text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-display font-bold mb-2 text-foreground">To</label>
            <input
              type="text"
              placeholder="Recipient name"
              value={config.recipientName}
              onChange={(e) => onChange({ ...config, recipientName: e.target.value })}
              className="w-full p-3 rounded-xl border-3 border-border bg-card font-display text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-display font-bold mb-2 text-foreground">Greeting Message</label>
          <textarea
            placeholder="Wishing you the sweetest birthday ever! 🎂"
            value={config.message}
            onChange={(e) => onChange({ ...config, message: e.target.value })}
            rows={3}
            className="w-full p-3 rounded-xl border-3 border-border bg-card font-display text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none resize-none"
          />
        </div>

        <div className="bg-muted p-3 rounded-xl">
          <p className="text-xs font-display font-bold text-muted-foreground mb-2">Share Link</p>
          <p className="text-xs text-foreground break-all font-mono">{shareUrl.slice(0, 80)}...</p>
        </div>

        <Button variant="kawaii" size="lg" onClick={handleCopy} className="w-full text-lg">
          {copied ? "Copied! ✅" : "Copy Share Link 📋"}
        </Button>
      </div>
    </div>
  );
}
