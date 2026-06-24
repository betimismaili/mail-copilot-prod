"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

interface Category {
  id: string;
  name: string;
  description: string;
  prompt_template: string;
  is_fallback: boolean;
}

interface CategoryListProps {
  categories: Category[];
}

export function CategoryList({ categories }: CategoryListProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const handleDelete = async (categoryId: string, categoryName: string) => {
    if (!confirm(`Are you sure you want to delete the "${categoryName}" category? This cannot be undone.`)) {
      return;
    }

    try {
      setDeleting(categoryId);

      const response = await fetch(`/api/categories/${categoryId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (data.success) {
        alert("✓ Category deleted successfully");
        router.refresh();
      } else {
        alert(`✗ Error: ${data.error}`);
      }
    } catch (error) {
      alert("✗ Failed to delete category");
    } finally {
      setDeleting(null);
    }
  };

  // Arrow key navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't handle when typing in inputs
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
        return;
      }

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.min(prev + 1, categories.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "e" && !deleting) {
        // Edit selected category
        e.preventDefault();
        const category = categories[selectedIndex];
        if (category) {
          router.push(`/categories/${category.id}/edit`);
        }
      } else if (e.key === "d" && !deleting) {
        // Delete selected category
        e.preventDefault();
        const category = categories[selectedIndex];
        if (category) {
          handleDelete(category.id, category.name);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [categories, selectedIndex, deleting, router]);

  // Scroll to selected category
  useEffect(() => {
    const selectedElement = document.getElementById(`category-${categories[selectedIndex]?.id}`);
    if (selectedElement) {
      selectedElement.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [selectedIndex, categories]);

  return (
    <>
      {/* Keyboard shortcuts hint */}
      <div className="flex justify-end mb-4">
        <p className="badge-soft text-xs font-medium px-3 py-1.5 rounded-[9px]" style={{ color: "var(--stone-600)" }}>
          ↑↓ navigate • E edit • D delete
        </p>
      </div>

      <div className="space-y-4">
        {categories.map((category, index) => {
          const isSelected = index === selectedIndex;
          return (
            <Card
              key={category.id}
              id={`category-${category.id}`}
              onClick={() => setSelectedIndex(index)}
              className={`glass-card shadow-card backdrop-blur-[18px] saturate-[140%] rounded-[18px] transition-all duration-300 hover:-translate-y-0.5 cursor-pointer ${
                isSelected ? 'surface-selected' : ''
              }`}
              style={isSelected ? {
                borderWidth: '2px',
                borderColor: 'var(--coral-500)',
                boxShadow: '0 0 0 3px var(--coral-500), 0 4px 16px oklch(0.72 0.16 25 / 0.2)'
              } : {}}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-primary" style={{
                      fontFamily: 'var(--font-display)',
                      letterSpacing: '-0.01em'
                    }}>{category.name}</CardTitle>
                    <CardDescription className="mt-2 text-secondary text-[0.875rem]" style={{ lineHeight: 1.6 }}>
                      {category.description}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/categories/${category.id}/edit`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-[13px] backdrop-blur-[12px] text-on-accent font-semibold"
                        title="Keyboard shortcut: E"
                        style={{
                          background: 'linear-gradient(135deg, var(--teal-500), var(--teal-600))',
                          borderColor: 'transparent'
                        }}
                      >
                        <Pencil className="h-4 w-4 mr-1" />
                        <span className="hidden sm:inline">Edit</span>
                        <kbd className="ml-2 hidden lg:inline-block px-2 py-0.5 text-xs font-mono rounded kbd-on-accent">E</kbd>
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      onClick={() => handleDelete(category.id, category.name)}
                      disabled={deleting !== null}
                      className="rounded-[13px] font-semibold text-on-accent"
                      title="Keyboard shortcut: D"
                      style={{
                        background: 'linear-gradient(135deg, var(--red-500), var(--red-600))'
                      }}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      <span className="hidden sm:inline">{deleting === category.id ? "Deleting..." : "Delete"}</span>
                      <kbd className="ml-2 hidden lg:inline-block px-2 py-0.5 text-xs font-mono rounded kbd-on-accent">D</kbd>
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-sm">
                  <p className="text-primary font-medium mb-2">AI Prompt Template:</p>
                  <div className="preview-bg text-secondary p-3 rounded-[13px] text-xs whitespace-pre-wrap max-h-32 overflow-y-auto" style={{
                    fontFamily: 'var(--font-mono)',
                    lineHeight: 1.6
                  }}>
                    {category.prompt_template}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
