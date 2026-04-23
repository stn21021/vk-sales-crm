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
      <aside
        className="hidden lg:flex flex-col fixed left-0 top-0 h-full w-56 py-6 px-3"
        style={{
          background: '#060b17',
          borderRight: '1px solid rgba(255,255,255,0.055)',
        }}
      >
        <div className="px-3 mb-8">
          <p
            className="text-[11px] font-bold uppercase tracking-[0.2em]"
            style={{
              background: 'linear-gradient(90deg, #00d4e0, #818cf8)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            VK Sales CRM
          </p>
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
                  !active && 'hover:bg-white/[0.04]'
                )}
                style={
                  active
                    ? {
                        background: 'rgba(0,212,224,0.09)',
                        color: '#00d4e0',
                        boxShadow: 'inset 2px 0 0 #00d4e0',
                      }
                    : { color: 'rgba(255,255,255,0.4)' }
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            )
          })}
        </nav>

        <div className="pt-4 px-3" style={{ borderTop: '1px solid rgba(255,255,255,0.055)' }}>
          <p className="text-sm font-medium text-white/75 truncate">{userName}</p>
          <p className="text-xs text-white/28 mb-3">{userRole === 'rop' ? 'РОП' : 'Менеджер'}</p>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-sm text-white/28 hover:text-rose-400 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Выйти
          </button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 flex justify-around py-2 z-50"
        style={{
          background: '#060b17',
          borderTop: '1px solid rgba(255,255,255,0.055)',
        }}
      >
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-1 px-3 py-1 rounded-lg text-xs transition-colors"
              style={{ color: active ? '#00d4e0' : 'rgba(255,255,255,0.35)' }}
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
