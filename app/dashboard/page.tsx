import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshEmailsButton } from "@/components/refresh-emails-button";
import { ProcessEmailsButton } from "@/components/process-emails-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { MailOpen, MailCheck, FolderTree, Sparkles, FileText, RefreshCw, Settings } from "lucide-react";
import { supabaseAdmin } from "@/lib/supabase";

export default async function DashboardPage() {
  const session = await getSession();

  // Redirect to home if not authenticated
  if (!session) {
    redirect("/");
  }

  // Fetch real stats
  const [draftsResult, emailsResult, categoriesResult] = await Promise.all([
    // Pending drafts count - need to join with emails to filter by user_id
    supabaseAdmin
      .from("drafts")
      .select("id, email:emails!inner(user_id)", { count: "exact", head: true })
      .is("approved_at", null)
      .eq("email.user_id", session.userId),

    // Total emails processed count
    supabaseAdmin
      .from("emails")
      .select("id", { count: "exact", head: true })
      .eq("user_id", session.userId),

    // Active categories count (non-fallback)
    supabaseAdmin
      .from("categories")
      .select("id", { count: "exact", head: true })
      .eq("user_id", session.userId)
      .eq("is_fallback", false)
  ]);

  const pendingDraftsCount = draftsResult.count || 0;
  const emailsProcessedCount = emailsResult.count || 0;
  const activeCategoriesCount = categoriesResult.count || 0;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b backdrop-blur-[22px] saturate-[140%] header-bg">
        <div className="container mx-auto px-6 py-5 flex items-center justify-between">
          <h1 className="text-[1.75rem] font-bold text-gradient-primary" style={{
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.02em'
          }}>
            Mail Copilot
          </h1>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <span className="text-sm font-medium text-secondary">{session.email}</span>
            <form action="/api/auth/logout" method="GET">
              <Button variant="outline" size="sm" type="submit" className="rounded-[13px] backdrop-blur-[12px] glass-card" style={{
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
              }}>
                Sign Out
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-8">
        {/* Compact Hero */}
        <div className="mb-8 backdrop-blur-[18px] saturate-[140%] border rounded-[18px] overflow-hidden glass-card shadow-card">
          <div className="relative px-6 py-8 text-center">
            <div className="absolute inset-0 opacity-20" style={{
              background: 'radial-gradient(ellipse 500px 300px at 50% 0%, oklch(0.88 0.12 35 / 0.2), transparent 70%)'
            }} />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] mb-3 hero-bg">
                <div className="w-1.5 h-1.5 rounded-full animate-pulse status-pulse" />
                <span className="text-xs font-medium" style={{ color: 'var(--coral-600)' }}>
                  Successfully Authenticated
                </span>
              </div>

              <h1 className="text-3xl md:text-4xl font-bold mb-2 text-gradient-primary" style={{
                fontFamily: 'var(--font-display)',
                letterSpacing: '-0.02em'
              }}>
                Welcome to Mail Copilot
              </h1>

              <p className="text-base md:text-lg text-secondary" style={{
                lineHeight: 1.6
              }}>
                AI-powered email management for <span className="text-gradient-primary" style={{
                  fontWeight: 600
                }}>Van Berg Makelaardij</span>
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions - Prominent Position */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 text-primary" style={{
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.01em'
          }}>Quick Actions</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <ProcessEmailsButton />
            <Button asChild variant="outline" className="h-24 rounded-[18px] backdrop-blur-[12px] saturate-[140%] border flex-col gap-3 transition-all duration-[250ms] hover:-translate-y-1 glass-card shadow-card-hover text-primary" style={{
              fontWeight: 600,
              fontSize: '0.9375rem'
            }}>
              <a href="/drafts" className="flex flex-col items-center gap-3">
                <FileText className="w-6 h-6" />
                <span>Review Drafts</span>
              </a>
            </Button>
            <RefreshEmailsButton />
            <Button asChild variant="outline" className="h-24 rounded-[18px] backdrop-blur-[12px] saturate-[140%] border flex-col gap-3 transition-all duration-[250ms] hover:-translate-y-1 glass-card shadow-card-hover text-primary" style={{
              fontWeight: 600,
              fontSize: '0.9375rem'
            }}>
              <a href="/categories" className="flex flex-col items-center gap-3">
                <Settings className="w-6 h-6" />
                <span>Manage Categories</span>
              </a>
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">

          {/* Stats Cards */}
          <Card className="backdrop-blur-[18px] saturate-[140%] border rounded-[18px] transition-all duration-300 hover:-translate-y-0.5 glass-card shadow-card-hover" style={{
            cursor: 'default'
          }}>
            <CardHeader>
              <CardTitle className="text-[0.9375rem] font-semibold flex items-center gap-2.5 text-secondary">
                <div className="flex items-center justify-center w-9 h-9 rounded-[10px] gradient-primary shadow-button-primary">
                  <MailOpen className="w-[1.125rem] h-[1.125rem] text-white" />
                </div>
                Pending Drafts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[2.5rem] font-bold leading-none text-gradient-primary" style={{
                letterSpacing: '-0.03em'
              }}>{pendingDraftsCount}</p>
              <p className="text-[0.8125rem] mt-2 text-secondary" style={{ opacity: 0.8 }}>
                Awaiting your review
              </p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-[18px] saturate-[140%] border rounded-[18px] transition-all duration-300 hover:-translate-y-0.5 glass-card shadow-card-hover" style={{
            cursor: 'default'
          }}>
            <CardHeader>
              <CardTitle className="text-[0.9375rem] font-semibold flex items-center gap-2.5 text-secondary">
                <div className="flex items-center justify-center w-9 h-9 rounded-[10px] gradient-primary shadow-button-primary">
                  <MailCheck className="w-[1.125rem] h-[1.125rem] text-white" />
                </div>
                Emails Processed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[2.5rem] font-bold leading-none text-gradient-primary" style={{
                letterSpacing: '-0.03em'
              }}>{emailsProcessedCount}</p>
              <p className="text-[0.8125rem] mt-2 text-secondary" style={{ opacity: 0.8 }}>
                Total emails analyzed
              </p>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-[18px] saturate-[140%] border rounded-[18px] transition-all duration-300 hover:-translate-y-0.5 glass-card shadow-card-hover" style={{
            cursor: 'default'
          }}>
            <CardHeader>
              <CardTitle className="text-[0.9375rem] font-semibold flex items-center gap-2.5 text-secondary">
                <div className="flex items-center justify-center w-9 h-9 rounded-[10px] gradient-primary shadow-button-primary">
                  <FolderTree className="w-[1.125rem] h-[1.125rem] text-white" />
                </div>
                Active Categories
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-[2.5rem] font-bold leading-none text-gradient-primary" style={{
                letterSpacing: '-0.03em'
              }}>{activeCategoriesCount}</p>
              <p className="text-[0.8125rem] mt-2 text-secondary" style={{ opacity: 0.8 }}>
                Active categories
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
