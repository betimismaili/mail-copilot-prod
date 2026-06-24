"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { DraftActions } from "@/components/draft-actions";
import { Save, X } from "lucide-react";

interface DraftCardProps {
  draft: any;
  isSelected?: boolean;
  onSelect?: () => void;
}

export function DraftCard({ draft, isSelected = false, onSelect }: DraftCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedSubject, setEditedSubject] = useState(draft.subject);
  const [editedBody, setEditedBody] = useState(draft.body);
  const [saving, setSaving] = useState(false);
  const [showFullEmail, setShowFullEmail] = useState(false);

  const handleSave = async () => {
    try {
      setSaving(true);

      const response = await fetch(`/api/drafts/${draft.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject: editedSubject,
          body: editedBody,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setIsEditing(false);
      } else {
        alert(`✗ Error: ${data.error}`);
      }
    } catch (error) {
      alert("✗ Failed to update draft");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditedSubject(draft.subject);
    setEditedBody(draft.body);
    setIsEditing(false);
  };

  // Keyboard shortcuts for edit mode
  useEffect(() => {
    if (!isEditing || !isSelected) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape to cancel
      if (e.key === "Escape") {
        e.preventDefault();
        handleCancel();
        return;
      }

      // Cmd/Ctrl + S to save
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        if (!saving) {
          handleSave();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isEditing, isSelected, saving, editedSubject, editedBody]);

  return (
    <Card
      id={`draft-${draft.id}`}
      onClick={onSelect}
      className={`overflow-hidden backdrop-blur-[18px] saturate-[140%] rounded-[18px] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
        isSelected ? 'surface-selected' : 'glass-card'
      }`}
      style={isSelected ? {
        borderWidth: '2px',
        borderColor: 'var(--coral-500)',
        boxShadow: '0 0 0 3px var(--coral-500), 0 4px 16px oklch(0.72 0.16 25 / 0.2)'
      } : {
        borderColor: 'var(--wa-border)'
      }}>
      <CardHeader className="backdrop-blur-[12px] preview-bg">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <CardTitle className="text-lg text-primary" style={{
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.01em'
              }}>
                {draft.email?.subject || "No subject"}
              </CardTitle>
              <Badge variant="outline" className="rounded-[9px] badge-soft" style={{
                borderColor: 'var(--coral-500)',
                color: 'var(--coral-600)'
              }}>{draft.category?.name || "Uncategorized"}</Badge>
            </div>
            <CardDescription className="text-[0.875rem] text-secondary" style={{ lineHeight: 1.6 }}>
              From: <strong>{draft.email?.sender || "Unknown"}</strong> ({draft.email?.sender_email || "unknown"})
              <br />
              Received: {new Date(draft.email?.received_at || draft.created_at).toLocaleString()}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-6 space-y-4">
        {/* Original Email */}
        <div>
          <h3 className="text-sm font-semibold mb-2 text-primary">Original Email:</h3>
          <div className="text-sm p-3 rounded-[13px] text-secondary kbd-light" style={{ lineHeight: 1.6 }}>
            <div className={showFullEmail ? "whitespace-pre-wrap" : "line-clamp-3"}>
              {draft.email?.body_text || draft.email?.body_snippet || "No preview available"}
            </div>
            {(draft.email?.body_text || draft.email?.body_snippet) && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowFullEmail(!showFullEmail);
                }}
                className="text-xs font-medium mt-2 transition-colors"
                style={{ color: 'var(--coral-500)' }}
              >
                {showFullEmail ? "Show less" : "Read more"}
              </button>
            )}
          </div>
        </div>

        {/* Draft Reply */}
        <div>
          <h3 className="text-sm font-semibold mb-2 text-primary">AI-Generated Draft Reply:</h3>
          {isEditing ? (
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium mb-1 block text-primary">Subject:</label>
                <Input
                  value={editedSubject}
                  onChange={(e) => setEditedSubject(e.target.value)}
                  className="rounded-[13px] input-bg"
                  style={{ borderColor: 'oklch(0.88 0.04 40 / 0.3)' }}
                />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block text-primary">Body:</label>
                <Textarea
                  value={editedBody}
                  onChange={(e) => setEditedBody(e.target.value)}
                  rows={10}
                  className="rounded-[13px] input-bg"
                  style={{
                    borderColor: 'oklch(0.88 0.04 40 / 0.3)',
                    fontFamily: 'var(--font-body)'
                  }}
                />
              </div>

              {/* Keyboard shortcuts hint */}
              <div className="flex justify-end">
                <p className="badge-soft text-xs font-medium px-3 py-1.5 rounded-[9px]" style={{ color: "var(--stone-600)" }}>
                  Esc cancel • ⌘S save
                </p>
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={saving}
                  className="rounded-[13px] backdrop-blur-[12px] text-on-accent font-semibold"
                  title="Keyboard shortcut: Escape"
                  style={{
                    background: 'linear-gradient(135deg, var(--red-500), var(--red-600))',
                    borderColor: 'transparent'
                  }}
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                  <kbd className="ml-2 hidden sm:inline-block px-2 py-0.5 text-xs font-mono rounded kbd-on-accent">Esc</kbd>
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="rounded-[13px] font-semibold text-on-accent shadow-button transition-all duration-[250ms] hover:-translate-y-0.5"
                  title="Keyboard shortcut: Ctrl/Cmd + S"
                  style={{
                    background: 'linear-gradient(135deg, var(--jade-500), var(--jade-600))'
                  }}
                >
                  <Save className="mr-2 h-4 w-4" />
                  {saving ? "Saving..." : "Save Changes"}
                  <kbd className="ml-2 hidden sm:inline-block px-2 py-0.5 text-xs font-mono rounded kbd-on-accent">⌘S</kbd>
                </Button>
              </div>
            </div>
          ) : (
            <div className="border rounded-[13px] p-4 space-y-3 draft-reply-bg" style={{
              borderColor: 'oklch(0.88 0.02 40 / 0.25)'
            }}>
              <div>
                <span className="text-sm font-medium text-primary">Subject: </span>
                <span className="text-sm text-secondary">{editedSubject}</span>
              </div>
              <div className="border-t pt-3" style={{ borderColor: 'oklch(0.88 0.02 40 / 0.15)' }}>
                <p className="text-sm whitespace-pre-wrap text-secondary" style={{ lineHeight: 1.6 }}>{editedBody}</p>
              </div>
            </div>
          )}
        </div>

        {/* AI Reasoning */}
        <details className="text-sm">
          <summary className="cursor-pointer font-medium transition-colors" style={{ color: 'var(--stone-600)' }}>
            View AI Reasoning
          </summary>
          <p className="mt-2 pl-4 border-l-2 text-sm" style={{
            color: 'var(--stone-700)',
            borderColor: 'var(--coral-300)',
            lineHeight: 1.6
          }}>
            {draft.reasoning}
          </p>
        </details>

        {/* Actions */}
        {!isEditing && <DraftActions draftId={draft.id} onEdit={() => setIsEditing(true)} isSelected={isSelected} />}
      </CardContent>
    </Card>
  );
}
