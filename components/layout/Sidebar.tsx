'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Target,
  CheckSquare,
  CalendarDays,
  Timer,
  BookOpen,
  Activity,
  Briefcase,
  Code2,
  TrendingUp,
  PenLine,
  BarChart3,
  Zap,
  FileText,
} from 'lucide-react'
import { ScrollArea } from '@/components/ui/scroll-area'

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/dashboard/goals', icon: Target, label: 'Goals' },
  { href: '/dashboard/tasks', icon: CheckSquare, label: 'Tasks' },
  { href: '/dashboard/planner', icon: CalendarDays, label: 'Daily Planner' },
  { href: '/dashboard/focus', icon: Timer, label: 'Focus Timer' },
  { href: '/dashboard/learning', icon: BookOpen, label: 'Learning' },
  { href: '/dashboard/habits', icon: Activity, label: 'Habits' },
  { href: '/dashboard/jobs', icon: Briefcase, label: 'Job Applications' },
  { href: '/dashboard/portfolio', icon: Code2, label: 'Portfolio' },
  { href: '/dashboard/skills', icon: TrendingUp, label: 'Skills' },
  { href: '/dashboard/reflections', icon: PenLine, label: 'Reflections' },
  { href: '/dashboard/notes', icon: FileText, label: 'Notes' },
  { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden w-64 shrink-0 border-r border-border bg-sidebar lg:flex lg:flex-col">
      <div className="flex h-16 items-center gap-2 border-b border-border px-6">
        <Zap className="h-5 w-5 text-primary" />
        <span className="font-bold text-sidebar-foreground">DeveloperOS</span>
      </div>
      <ScrollArea className="flex-1 py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                )}
              >
                <item.icon className="h-4 w-4 shrink-0" />
                {item.label}
              </Link>
            )
          })}
        </nav>
      </ScrollArea>
    </aside>
  )
}
