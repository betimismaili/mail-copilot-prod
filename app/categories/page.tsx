import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { supabaseAdmin } from "@/lib/supabase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Settings } from "lucide-react";
import Link from "next/link";
import { CategoryList } from "@/components/category-list";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function CategoriesPage() {
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  // Fetch user's categories
  const { data: categories, error } = await supabaseAdmin
    .from("categories")
    .select("*")
    .eq("user_id", session.userId)
    .order("is_fallback", { ascending: false }) // Fallback last
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching categories:", error);
  }

  const userCategories = categories || [];
  const regularCategories = userCategories.filter((c) => !c.is_fallback);
  const fallbackCategory = userCategories.find((c) => c.is_fallback);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="header-bg border-b backdrop-blur-[22px] saturate-[140%]">
        <div className="container mx-auto px-6 py-5 flex items-center justify-between">
          <h1 className="text-gradient-primary text-[1.75rem] font-bold" style={{
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.02em'
          }}>
            Mail Copilot
          </h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <span className="text-secondary text-sm font-medium">{session.email}</span>
            <form action="/api/auth/logout" method="GET">
              <Button variant="outline" size="sm" type="submit" className="glass-card rounded-[13px] backdrop-blur-[12px]">
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="rounded-[13px] px-0">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Button>
          </Link>
        </div>

        {/* Page Title */}
        <h2 className="text-primary text-2xl font-bold mb-6" style={{
          fontFamily: 'var(--font-display)',
          letterSpacing: '-0.02em'
        }}>Manage Categories</h2>
        <div className="space-y-6">
          {/* Description */}
          <Card className="glass-card shadow-card backdrop-blur-[18px] saturate-[140%] border rounded-[18px]">
            <CardHeader>
              <CardTitle className="text-primary" style={{
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.01em'
              }}>Email Categories</CardTitle>
              <CardDescription className="text-secondary text-[0.9375rem]" style={{ lineHeight: 1.6 }}>
                Define categories to classify incoming emails. Each category has a custom AI prompt that determines how responses are generated.
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Add New Category Button */}
          <div className="flex justify-end">
            <Link href="/categories/new">
              <Button
                className="rounded-[13px] font-semibold text-on-accent shadow-button-primary"
                style={{
                  background: 'linear-gradient(135deg, var(--coral-500), var(--amber-500))'
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add New Category
              </Button>
            </Link>
          </div>

          {/* Regular Categories */}
          <div className="space-y-4">
            <h2 className="text-primary text-lg font-semibold" style={{
              fontFamily: 'var(--font-display)',
              letterSpacing: '-0.01em'
            }}>Active Categories ({regularCategories.length})</h2>
            {regularCategories.length === 0 ? (
              <Card className="glass-card shadow-card backdrop-blur-[18px] saturate-[140%] border rounded-[18px]">
                <CardContent className="text-secondary py-8 text-center">
                  No categories yet. Create your first category to start classifying emails.
                </CardContent>
              </Card>
            ) : (
              <CategoryList categories={regularCategories} />
            )}
          </div>

          {/* Fallback Category */}
          {fallbackCategory && (
            <div className="space-y-4">
              <h2 className="text-primary text-lg font-semibold flex items-center gap-2" style={{
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.01em'
              }}>
                Fallback Category
                <Badge variant="secondary" className="rounded-[9px]" style={{
                  background: 'var(--amber-50)',
                  color: 'var(--amber-600)',
                  borderColor: 'var(--amber-500)'
                }}>Default</Badge>
              </h2>
              <Card className="glass-card shadow-card backdrop-blur-[18px] saturate-[140%] border rounded-[18px]">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-primary" style={{
                        fontFamily: 'var(--font-display)',
                        letterSpacing: '-0.01em'
                      }}>{fallbackCategory.name}</CardTitle>
                      <CardDescription className="text-secondary mt-2 text-[0.875rem]" style={{ lineHeight: 1.6 }}>
                        {fallbackCategory.description}
                      </CardDescription>
                    </div>
                    <Link href={`/categories/${fallbackCategory.id}/edit`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-[13px] backdrop-blur-[12px] text-on-accent font-semibold"
                        style={{
                          background: 'linear-gradient(135deg, var(--teal-500), var(--teal-600))',
                          borderColor: 'transparent'
                        }}
                      >
                        <Settings className="mr-2 h-4 w-4" />
                        Edit Prompt
                      </Button>
                    </Link>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-sm">
                    <p className="text-primary font-medium mb-2">AI Prompt Template:</p>
                    <div className="preview-bg text-secondary p-3 rounded-[13px] text-xs whitespace-pre-wrap" style={{
                      fontFamily: 'var(--font-mono)',
                      lineHeight: 1.6
                    }}>
                      {fallbackCategory.prompt_template}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
