"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

export function ProcessEmailsButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleProcess = async () => {
    try {
      setLoading(true);
      setMessage(null);

      const response = await fetch("/api/emails/process", {
        method: "POST",
      });

      const data = await response.json();

      if (data.success) {
        setMessage(
          `✓ Processed ${data.data.succeeded} emails successfully (${data.data.failed} failed)`
        );
      } else {
        setMessage(`✗ Error: ${data.error}`);
      }
    } catch (error) {
      setMessage("✗ Failed to process emails");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        className="glass-card shadow-card-hover text-primary h-24 w-full rounded-[18px] backdrop-blur-[12px] saturate-[140%] border flex-col gap-3 transition-all duration-[250ms] hover:-translate-y-1 disabled:opacity-50 disabled:transform-none"
        onClick={handleProcess}
        disabled={loading}
        style={{
          fontWeight: 600,
          fontSize: '0.9375rem'
        }}
      >
        <Sparkles className={`w-6 h-6 ${loading ? "animate-pulse" : ""}`} />
        <span>{loading ? "Processing with AI..." : "Process Emails"}</span>
      </Button>
      {message && (
        <p className="text-primary text-xs text-center opacity-80">{message}</p>
      )}
    </div>
  );
}
