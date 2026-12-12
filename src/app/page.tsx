import Link from 'next/link';
import { ArrowRight, Sparkles, ShieldCheck, BarChart3, Layers } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Layers className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold tracking-tight">NexusAI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/login">
              <Button size="sm">
                Launch Demo <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 lg:py-28">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1 text-xs font-medium text-primary">
            <Sparkles className="h-3.5 w-3.5" /> Enterprise AI SaaS Intelligence Platform
          </div>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Turn SaaS Telemetry into{' '}
            <span className="text-primary">Streaming AI Decisions</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">
            Monitor MRR velocity, detect workspace churn risks early, and query your live customer
            operations through an embedded Generative AI copilot.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link href="/login">
              <Button size="lg">
                Open Live Dashboard <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login?role=viewer">
              <Button variant="outline" size="lg">
                Explore Read-Only Analyst Mode
              </Button>
            </Link>
          </div>
        </section>

        <section className="mx-auto grid max-w-6xl gap-6 px-4 pb-24 sm:px-6 md:grid-cols-3">
          <Card>
            <CardContent className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Sparkles className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold">Streaming AI Copilot</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Real-time Server-Sent Events (SSE) token streaming grounded in live workspace MRR,
                seat adoption, and churn signals.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <BarChart3 className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold">Interactive Operations Table</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Server-driven search, multi-tier plan & status filtering, column sorting, and
                paginated CRUD workflows.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold">Edge Auth & RBAC</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Protected routes via Next.js middleware, HTTP-only session cookies, and backend
                role-based authorization enforcement.
              </p>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
