import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { supabaseAdmin } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { CategoryForm } from "@/components/category-form";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function EditCategoryPage({
  params,
}: {
  params: Promise<{ categoryId: string }>;
}) {
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  const { categoryId } = await params;

  // Fetch the category
  const { data: category, error } = await supabaseAdmin
    .from("categories")
    .select("*")
    .eq("id", categoryId)
    .eq("user_id", session.userId)
    .single();

  if (error || !category) {
    redirect("/categories");
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="header-bg border-b backdrop-blur-[22px] saturate-[140%]">
        <div className="container mx-auto px-6 py-5 flex items-center justify-between">
          <h1
            className="text-gradient-primary text-[1.75rem] font-bold"
            style={{
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.02em"
            }}
          >
            Mail Copilot
          </h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <span className="text-secondary text-sm font-medium">
              {session.email}
            </span>
            <form action="/api/auth/logout" method="GET">
              <Button
                variant="outline"
                size="sm"
                type="submit"
                className="glass-card rounded-[13px] backdrop-blur-[12px]"
              >
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8 max-w-3xl">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/categories">
            <Button variant="ghost" size="sm" className="rounded-[13px] px-0">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Categories
            </Button>
          </Link>
        </div>

        {/* Page Title */}
        <h2
          className="text-primary text-2xl font-bold mb-6"
          style={{
            fontFamily: "var(--font-display)",
            letterSpacing: "-0.02em"
          }}
        >
          Edit Category
        </h2>

        <CategoryForm userId={session.userId} category={category} />
      </main>
    </div>
  );
}
