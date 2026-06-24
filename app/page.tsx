import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Mail, Sparkles, Zap } from "lucide-react";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8">
      <div className="w-full max-w-2xl space-y-12">
        {/* Logo/Title */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center mb-6">
            <div className="gradient-primary flex items-center justify-center w-20 h-20 rounded-[18px] shadow-[0_8px_28px_oklch(0.702_0.172_33_/_0.32)]">
              <Mail className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-gradient-primary text-5xl font-bold tracking-[-0.02em] font-[family-name:var(--font-display)]">
            Mail Copilot
          </h1>
          <p className="text-primary text-xl leading-[1.6] font-[family-name:var(--font-body)]">
            AI-powered Gmail management for Van Berg Makelaardij
          </p>
        </div>

        {/* Main Card */}
        <Card className="glass-card">
          <CardHeader className="text-center">
            <CardTitle className="text-primary text-2xl tracking-[-0.01em] font-[family-name:var(--font-display)]">Get Started</CardTitle>
            <CardDescription className="text-primary text-[0.9375rem] leading-[1.6]">
              Sign in with your Google Workspace account to begin using AI-powered email management
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            {/* Features */}
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="gradient-primary flex items-center justify-center w-8 h-8 rounded-[10px] flex-shrink-0 shadow-[0_2px_8px_oklch(0.72_0.16_25_/_0.2)]">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-primary text-sm font-medium">AI Classification</p>
                  <p className="text-secondary text-sm leading-[1.6]">
                    Automatically categorizes emails using intelligent rules
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="gradient-primary flex items-center justify-center w-8 h-8 rounded-[10px] flex-shrink-0 shadow-[0_2px_8px_oklch(0.72_0.16_25_/_0.2)]">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-primary text-sm font-medium">Draft Generation</p>
                  <p className="text-secondary text-sm leading-[1.6]">
                    Creates professional Dutch responses for review before sending
                  </p>
                </div>
              </div>
            </div>

            {/* Sign In Button */}
            <Button asChild size="lg" className="gradient-primary w-full h-12 rounded-[13px] text-white font-semibold text-[0.9375rem] shadow-[0_4px_16px_oklch(0.72_0.16_25_/_0.3)] transition-all duration-[250ms] hover:-translate-y-1">
              <a href="/api/auth/google">Sign in with Google</a>
            </Button>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-sm" style={{ color: 'var(--stone-600)' }}>
          Secure authentication via Google OAuth. Your data stays private.
        </p>
      </div>
    </main>
  );
}
