"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

export function RefreshEmailsButton() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleRefresh = async () => {
    try {
      setLoading(true);
      setMessage(null);

      const response = await fetch("/api/emails/ingest", {
        method: "POST",
      });

      const data = await response.json();

      if (data.success) {
        setMessage(
          `✓ Ingested ${data.data.saved} new emails (${data.data.processed} total processed)`
        );
      } else {
        setMessage(`✗ Error: ${data.error}`);
      }
    } catch (error) {
      setMessage("✗ Failed to refresh emails");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button
        variant="outline"
        className="glass-card text-primary h-24 w-full rounded-[18px] flex-col gap-3 font-semibold text-[0.9375rem] transition-all duration-[250ms] hover:-translate-y-1 disabled:opacity-50 disabled:transform-none"
        onClick={handleRefresh}
        disabled={loading}
      >
        <RefreshCw className={`w-6 h-6 ${loading ? "animate-spin" : ""}`} />
        <span>{loading ? "Refreshing..." : "Refresh Emails"}</span>
      </Button>
      {message && (
        <p className="text-primary text-xs text-center opacity-80">{message}</p>
      )}
    </div>
  );
}
