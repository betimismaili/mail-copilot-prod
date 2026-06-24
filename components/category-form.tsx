"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Save, X } from "lucide-react";

// Zod schema for category form validation
const categorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(100, "Category name must be less than 100 characters"),
  description: z.string().min(1, "Description is required").max(500, "Description must be less than 500 characters"),
  prompt_template: z.string().min(10, "Prompt template must be at least 10 characters").max(5000, "Prompt template must be less than 5000 characters"),
});

type CategoryFormData = z.infer<typeof categorySchema>;

interface CategoryFormProps {
  userId: string;
  category?: {
    id: string;
    name: string;
    description: string;
    prompt_template: string;
    is_fallback: boolean;
  };
}

export function CategoryForm({ userId, category }: CategoryFormProps) {
  const router = useRouter();
  const isEditing = !!category;
  const isFallback = category?.is_fallback || false;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name || "",
      description: category?.description || "",
      prompt_template: category?.prompt_template || "",
    },
  });

  const onSubmit = async (data: CategoryFormData) => {
    try {
      const url = isEditing ? `/api/categories/${category.id}` : "/api/categories";
      const method = isEditing ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          user_id: userId,
        }),
      });

      const result = await response.json();

      if (result.success) {
        alert(isEditing ? "✓ Category updated successfully" : "✓ Category created successfully");
        router.push("/categories");
        router.refresh();
      } else {
        alert(`✗ Error: ${result.error}`);
      }
    } catch (error) {
      alert(isEditing ? "✗ Failed to update category" : "✗ Failed to create category");
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Escape to cancel (only if not typing in input/textarea)
      const target = e.target as HTMLElement;
      const isTyping = target.tagName === "INPUT" || target.tagName === "TEXTAREA";

      if (e.key === "Escape" && !isTyping && !isSubmitting) {
        e.preventDefault();
        router.push("/categories");
      }

      // Cmd/Ctrl + S to save
      if ((e.metaKey || e.ctrlKey) && e.key === "s" && !isSubmitting) {
        e.preventDefault();
        handleSubmit(onSubmit)();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSubmitting, router, handleSubmit, onSubmit]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Card className="glass-card shadow-card backdrop-blur-[18px] saturate-[140%] border rounded-[18px]">
        <CardHeader>
          <CardTitle className="text-primary" style={{
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.01em'
          }}>{isEditing ? "Edit Category" : "Create New Category"}</CardTitle>
          <CardDescription className="text-secondary text-[0.9375rem]" style={{ lineHeight: 1.6 }}>
            {isFallback
              ? "This is the fallback category. You can only edit the AI prompt template."
              : "Define a new category for classifying emails with a custom AI prompt."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-primary" style={{ fontWeight: 500 }}>Category Name</Label>
            <Input
              id="name"
              placeholder="e.g., Viewing Request"
              {...register("name")}
              disabled={isFallback}
              className="input-bg rounded-[13px]"
              style={{
                borderColor: errors.name ? 'var(--coral-500)' : 'oklch(0.88 0.04 40 / 0.3)'
              }}
            />
            {errors.name && (
              <p className="text-xs" style={{ color: 'var(--coral-600)' }}>
                {errors.name.message}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-primary" style={{ fontWeight: 500 }}>Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of what emails belong to this category..."
              {...register("description")}
              disabled={isFallback}
              rows={3}
              className="input-bg rounded-[13px]"
              style={{
                borderColor: errors.description ? 'var(--coral-500)' : 'oklch(0.88 0.04 40 / 0.3)'
              }}
            />
            {errors.description && (
              <p className="text-xs" style={{ color: 'var(--coral-600)' }}>
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Prompt Template */}
          <div className="space-y-2">
            <Label htmlFor="prompt_template" className="text-primary" style={{ fontWeight: 500 }}>AI Prompt Template</Label>
            <Textarea
              id="prompt_template"
              placeholder={`Write a prompt that tells the AI how to respond to emails in this category. Example:\n\nYou are a Dutch real estate assistant. Write a professional email response to viewing requests. Include:\n- Confirmation of the viewing request\n- Available time slots\n- Property address\n- Contact information for questions\n\nKeep the tone friendly and professional in Dutch.`}
              {...register("prompt_template")}
              rows={12}
              className="input-bg rounded-[13px] text-sm"
              style={{
                fontFamily: 'var(--font-mono)',
                borderColor: errors.prompt_template ? 'var(--coral-500)' : 'oklch(0.88 0.04 40 / 0.3)'
              }}
            />
            {errors.prompt_template && (
              <p className="text-xs" style={{ color: 'var(--coral-600)' }}>
                {errors.prompt_template.message}
              </p>
            )}
            <p className="text-xs" style={{ color: 'var(--stone-600)' }}>
              This prompt will guide the AI in generating responses for emails classified under this category.
            </p>
          </div>

          {/* Keyboard shortcuts hint */}
          <div className="flex justify-end mb-2">
            <p className="badge-soft text-xs font-medium px-3 py-1.5 rounded-[9px]" style={{ color: "var(--stone-600)" }}>
              Esc cancel • ⌘S save
            </p>
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => router.push("/categories")}
              disabled={isSubmitting}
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
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="rounded-[13px] font-semibold text-on-accent shadow-button transition-all duration-[250ms] hover:-translate-y-0.5"
              title="Keyboard shortcut: Ctrl/Cmd + S"
              style={{
                background: 'linear-gradient(135deg, var(--jade-500), var(--jade-600))'
              }}
            >
              <Save className="mr-2 h-4 w-4" />
              {isSubmitting ? "Saving..." : isEditing ? "Update Category" : "Create Category"}
              <kbd className="ml-2 hidden sm:inline-block px-2 py-0.5 text-xs font-mono rounded kbd-on-accent">⌘S</kbd>
            </Button>
          </div>
        </CardContent>
      </Card>
    </form>
  );
}
