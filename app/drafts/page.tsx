import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { supabaseAdmin } from "@/lib/supabase";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";
import { DraftsList } from "@/components/drafts-list";
import { ThemeToggle } from "@/components/theme-toggle";

export default async function DraftsPage() {
  const session = await getSession();

  if (!session) {
    redirect("/");
  }

  // Fetch drafts with email and category data
  const { data: drafts, error } = await supabaseAdmin
    .from("drafts")
    .select(
      `
      *,
      email:emails(id, sender, sender_email, subject, body_snippet, body_text, received_at),
      category:categories(id, name)
    `,
    )
    .eq("email.user_id", session.userId)
    .is("approved_at", null)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    console.error("Error fetching drafts:", error);
  }

  const pendingDrafts = drafts || [];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header
        className="header-bg border-b backdrop-blur-[22px] saturate-[140%]"
      >
        <div className="container mx-auto px-6 py-5 flex items-center justify-between">
          <h1
            className="text-gradient-primary text-[1.75rem] font-bold"
            style={{
              fontFamily: "var(--font-display)",
              letterSpacing: "-0.02em",
            }}
          >
            Mail Copilot
          </h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <span
              className="text-secondary text-sm font-medium"
            >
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
        <h2
          className="text-primary text-2xl font-bold mb-6"
          style={{
            fontFamily: "var(--font-display)",
            letterSpacing: "-0.02em",
          }}
        >
          Review Drafts
        </h2>
        {pendingDrafts.length === 0 ? (
          <Card
            className="glass-card shadow-card backdrop-blur-[18px] saturate-[140%] border rounded-[18px]"
          >
            <CardContent className="flex flex-col items-center justify-center py-12">
              <div
                className="gradient-primary shadow-button-primary flex items-center justify-center w-16 h-16 rounded-[13px] mb-4"
              >
                <Mail className="h-8 w-8 text-white" />
              </div>
              <h2
                className="text-primary text-xl font-semibold mb-2"
                style={{
                  fontFamily: "var(--font-display)",
                }}
              >
                No pending drafts
              </h2>
              <p
                className="text-secondary text-sm text-center"
                style={{ lineHeight: 1.6 }}
              >
                Process some emails first to generate draft replies!
              </p>
              <Link href="/dashboard" className="mt-6">
                <Button className="rounded-[13px]">Go to Dashboard</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <DraftsList drafts={pendingDrafts} />
        )}
      </main>
    </div>
  );
}
