import Link from 'next/link'
import { buttonVariants } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Target,
  CheckSquare,
  Clock,
  BookOpen,
  Activity,
  Briefcase,
  Code2,
  BarChart3,
  Brain,
  Trophy,
  Zap,
  ArrowRight,
} from 'lucide-react'

const features = [
  {
    icon: Target,
    title: 'Goal Management',
    description: 'Set long-term goals, break them into milestones, projects, and actionable tasks.',
  },
  {
    icon: Clock,
    title: 'Focus Timer',
    description: 'Pomodoro and custom deep-work sessions with per-session analytics.',
  },
  {
    icon: BookOpen,
    title: 'Learning Journal',
    description: 'Log daily learning, build a personal knowledge base, and track skill growth.',
  },
  {
    icon: Activity,
    title: 'Habit Tracker',
    description: 'Build positive habits with streaks, heatmaps, and completion analytics.',
  },
  {
    icon: Briefcase,
    title: 'Job Applications',
    description: 'Track applications through the full pipeline with response-rate analytics.',
  },
  {
    icon: Code2,
    title: 'Portfolio Projects',
    description: 'Manage portfolio projects with tech stacks, live links, and progress tracking.',
  },
  {
    icon: BarChart3,
    title: 'Analytics & Reports',
    description: 'Daily, weekly, and monthly reports with beautiful interactive charts.',
  },
  {
    icon: Brain,
    title: 'AI Productivity Coach',
    description: 'Personalized AI insights, daily summaries, and tomorrow planning powered by Claude.',
  },
  {
    icon: Trophy,
    title: 'Achievements',
    description: 'Earn badges for streaks, milestones, and consistency to stay motivated.',
  },
]

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Zap className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold">DeveloperOS</span>
          </div>
          <nav className="flex items-center gap-3">
            <Link href="/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
              Sign in
            </Link>
            <Link href="/register" className={buttonVariants({ size: 'sm' })}>
              Get started free
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden py-24 sm:py-32">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
            <Badge variant="secondary" className="mb-6">
              Personal Productivity for Developers
            </Badge>
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-6xl">
              Your Personal Operating System
              <br />
              <span className="text-muted-foreground">for Developer Growth</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground sm:text-xl">
              Track goals, tasks, learning, habits, job applications, and career progress — all from a
              single dashboard powered by AI insights.
            </p>
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              <Link
                href="/register"
                className={cn(buttonVariants({ size: 'lg' }), 'min-w-40')}
              >
                Start for free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'min-w-40')}
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>

        {/* Features grid */}
        <section className="border-t border-border py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mb-16 text-center">
              <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Everything you need to level up
              </h2>
              <p className="mx-auto max-w-xl text-muted-foreground">
                DeveloperOS combines productivity, learning, and career tracking into one intelligent
                platform built specifically for developers.
              </p>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="group rounded-xl border border-border bg-card p-6 transition-shadow hover:shadow-md"
                >
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="mb-2 font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground">{f.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border bg-muted/30 py-24">
          <div className="mx-auto max-w-2xl px-4 text-center sm:px-6">
            <h2 className="mb-4 text-3xl font-bold tracking-tight">Ready to grow systematically?</h2>
            <p className="mb-8 text-muted-foreground">
              Join developers who use DeveloperOS to track their progress and achieve their goals faster.
            </p>
            <Link href="/register" className={cn(buttonVariants({ size: 'lg' }), 'min-w-40')}>
              Create your account <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-muted-foreground sm:px-6">
          <div className="flex items-center justify-center gap-2">
            <Zap className="h-4 w-4" />
            <span>DeveloperOS — Built for developers who want to grow.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
