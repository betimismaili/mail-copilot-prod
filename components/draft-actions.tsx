"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, X, Edit } from "lucide-react";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";

interface DraftActionsProps {
  draftId: string;
  onEdit?: () => void;
  isSelected?: boolean;
}

export function DraftActions({ draftId, onEdit, isSelected = false }: DraftActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);

  const handleApprove = async () => {
    if (!confirm("Approve this draft and send it to Gmail?")) return;

    try {
      setLoading("approve");

      const response = await fetch(`/api/drafts/${draftId}/approve`, {
        method: "POST",
      });

      const data = await response.json();

      if (data.success) {
        router.refresh();
      } else {
        alert(`✗ Error: ${data.error}`);
      }
    } catch (error) {
      alert("✗ Failed to approve draft");
    } finally {
      setLoading(null);
    }
  };

  const handleReject = async () => {
    if (!confirm("Reject and delete this draft? This cannot be undone.")) return;

    try {
      setLoading("reject");

      const response = await fetch(`/api/drafts/${draftId}/reject`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        router.refresh();
      } else {
        alert(`✗ Error: ${data.error}`);
      }
    } catch (error) {
      alert("✗ Failed to reject draft");
    } finally {
      setLoading(null);
    }
  };

  // Keyboard shortcuts: a=approve, e=edit, s=skip (reject)
  // Only enable when this draft is selected AND not loading
  useKeyboardShortcuts([
    {
      key: "a",
      action: handleApprove,
      description: "Approve draft",
      preventDefault: true,
    },
    {
      key: "e",
      action: () => onEdit?.(),
      description: "Edit draft",
      preventDefault: true,
    },
    {
      key: "s",
      action: handleReject,
      description: "Skip (reject) draft",
      preventDefault: true,
    },
  ], isSelected && loading === null);

  return (
    <div className="flex gap-3 pt-2">
      <Button
        className="flex-1 rounded-[13px] font-semibold transition-all duration-[250ms] hover:-translate-y-0.5 shadow-button text-on-accent"
        size="lg"
        onClick={handleApprove}
        disabled={loading !== null}
        title="Keyboard shortcut: A"
        style={{
          background: 'linear-gradient(135deg, var(--jade-500), var(--jade-600))'
        }}
      >
        <Check className="mr-2 h-4 w-4" />
        {loading === "approve" ? "Sending..." : "Approve & Send to Gmail"}
        <kbd className="ml-2 hidden sm:inline-block px-2 py-0.5 text-xs font-mono rounded kbd-on-accent" style={{
          fontSize: 'inherit',
          fontWeight: 'inherit'
        }}>A</kbd>
      </Button>
      <Button
        variant="outline"
        size="lg"
        onClick={onEdit}
        disabled={loading !== null || !onEdit}
        className="rounded-[13px] backdrop-blur-[12px] text-on-accent font-semibold"
        title="Keyboard shortcut: E"
        style={{
          background: 'linear-gradient(135deg, var(--teal-500), var(--teal-600))',
          borderColor: 'transparent'
        }}
      >
        <Edit className="mr-2 h-4 w-4" />
        Edit Draft
        <kbd className="ml-2 hidden sm:inline-block px-2 py-0.5 text-xs font-mono rounded kbd-on-accent" style={{
          fontSize: 'inherit',
          fontWeight: 'inherit'
        }}>E</kbd>
      </Button>
      <Button
        size="lg"
        onClick={handleReject}
        disabled={loading !== null}
        className="rounded-[13px] font-semibold transition-all duration-[250ms] hover:-translate-y-0.5 shadow-button-danger text-on-accent"
        title="Keyboard shortcut: S"
        style={{
          background: 'linear-gradient(135deg, var(--red-500), var(--red-600))'
        }}
      >
        <X className="mr-2 h-4 w-4" />
        {loading === "reject" ? "Deleting..." : "Reject"}
        <kbd className="ml-2 hidden sm:inline-block px-2 py-0.5 text-xs font-mono rounded kbd-on-accent" style={{
          fontSize: 'inherit',
          fontWeight: 'inherit'
        }}>S</kbd>
      </Button>
    </div>
  );
}
