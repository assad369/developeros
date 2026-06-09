'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard, Target, CheckSquare, CalendarDays, Timer,
  BookOpen, Activity, Briefcase, Code2, TrendingUp, PenLine, BarChart3, Zap,
} from 'lucide-react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useUIStore } from '@/store/useUIStore'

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
  { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics' },
]

export function MobileNav() {
  const pathname = usePathname()
  const { sidebarOpen, setSidebarOpen } = useUIStore()

  return (
    <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
      <SheetContent side="left" className="w-64 p-0">
        <SheetHeader className="flex h-16 items-center justify-start border-b border-border px-6">
          <SheetTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-primary" />
            DeveloperOS
          </SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1 py-4">
          <nav className="space-y-1 px-3">
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-accent text-accent-foreground'
                      : 'text-foreground/70 hover:bg-accent/50 hover:text-foreground'
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
