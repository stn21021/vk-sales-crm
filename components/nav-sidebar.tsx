'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LayoutDashboard, Users, FileText, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

const navItems = [
  { href: '/dashboard', label: 'Дашборд', icon: LayoutDashboard },
  { href: '/leads', label: 'Лиды', icon: Users },
  { href: '/reports', label: 'Отчёты', icon: FileText },
]

interface NavSidebarProps {
  userName: string
  userRole: string
}

export default function NavSidebar({ userName, userRole }: NavSidebarProps) {
  const pathname = usePathname()
  const router = useRouter()

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-56 py-6 px-3 bg-[#111318]">
        <div className="px-3 mb-8">
          <p className="text-white font-semibold text-base tracking-tight">VK Sales</p>
          <p className="text-slate-500 text-xs mt-0.5 font-medium">CRM</p>
        </div>

        <nav className="flex-1 space-y-0.5">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150',
                  active
                    ? 'bg-white/[0.1] text-white'
                    : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200',
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="pt-4 px-3 border-t border-white/[0.08]">
          <p className="text-sm font-medium text-slate-200 truncate">{userName}</p>
          <p className="text-xs text-slate-500 mb-3">{userRole === 'rop' ? 'РОП' : 'Менеджер'}</p>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-red-400 transition-colors duration-150"
          >
            <LogOut className="w-4 h-4" />
            Выйти
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-[#111318] border-t border-white/[0.08] flex justify-around py-2 z-50">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-xs transition-colors',
                active ? 'text-white' : 'text-slate-500'
              )}
            >
              <Icon className="w-5 h-5" />
              {label}
            </Link>
          )
        })}
      </nav>
    </>
  )
}
