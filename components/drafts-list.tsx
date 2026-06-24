"use client";

import { useState, useEffect } from "react";
import { DraftCard } from "./draft-card";

interface DraftsListProps {
  drafts: any[];
}

export function DraftsList({ drafts }: DraftsListProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  // Arrow key navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't handle arrow keys when typing in input/textarea
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, drafts.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drafts.length]);

  // Scroll to selected draft when selection changes
  useEffect(() => {
    const selectedElement = document.getElementById(`draft-${drafts[selectedIndex]?.id}`);
    if (selectedElement) {
      selectedElement.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [selectedIndex, drafts]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-primary text-sm font-medium">
          {drafts.length} draft{drafts.length !== 1 ? "s" : ""} awaiting review
        </p>
        <p className="badge-soft text-xs font-medium px-3 py-1.5 rounded-[9px]" style={{ color: "var(--stone-600)" }}>
          ↑↓ navigate • A approve • E edit • S skip • Esc cancel • ⌘S save
        </p>
      </div>

      {drafts.map((draft: any, index: number) => (
        <DraftCard
          key={draft.id}
          draft={draft}
          isSelected={index === selectedIndex}
          onSelect={() => setSelectedIndex(index)}
        />
      ))}
    </div>
  );
}
