'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase'
import { useUser, canAccess, TIER_LABEL, TIER_COLOR } from '@/lib/use-user'
import { APP_VERSION } from '@/lib/version'
import FloatingChat from './_components/FloatingChat'
import QuotaHeader from './_components/QuotaHeader'
import ScrollToTop from './_components/ScrollToTop'

const NAV_ITEMS: { href: string; label: string; icon: string; tier: 'starter' | 'vip' | 'vvip' | null }[] = [
  { href: '/dashboard', label: 'Overview', icon: '🏠', tier: null },
  { href: '/dashboard/study-planner', label: 'Database Study Planner', icon: '🧭', tier: null },
  { href: '/dashboard/lpdp', label: 'LPDP Center', icon: '🛡️', tier: null },
  { href: '/dashboard/aas', label: 'AAS Center', icon: '🦘', tier: null },
  { href: '/chat/aas', label: 'Chat AAS · AI DenDhana', icon: '🇦🇺', tier: null },
  { href: '/chat/lpdp', label: 'Chat LPDP · AI DenDhana', icon: '🇮🇩', tier: null },
  { href: '/chat', label: 'Tanya Produk & Layanan', icon: '💬', tier: null },
  { href: '/dashboard/learn', label: 'Learning Modules', icon: '📚', tier: 'starter' },
  { href: '/tracker', label: 'Scholarship Tracker', icon: '📋', tier: 'starter' },
  { href: '/dashboard/calendar', label: 'Kalender Beasiswa', icon: '📅', tier: 'vip' },
  { href: '/dashboard/documents', label: 'Checklist Dokumen', icon: '✅', tier: 'starter' },
  { href: '/dashboard/ielts', label: 'IELTS Tracker', icon: '🎯', tier: 'vip' },
  { href: '/dashboard/cv', label: 'CV Analyzer', icon: '📄', tier: 'vip' },
  { href: '/dashboard/essay', label: 'Essay Workshop', icon: '✏️', tier: 'vvip' },
  { href: '/dashboard/affiliate', label: 'Afiliasi & Komisi', icon: '🤝', tier: null },
  { href: '/dashboard/alumni', label: 'Awardee Alumni', icon: '🎓', tier: null },
  { href: '/dashboard/achievements', label: 'Achievements', icon: '🏆', tier: 'starter' },
  { href: '/dashboard/profile', label: 'Profil Saya', icon: '👤', tier: null },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser()
  const [menuOpen, setMenuOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false
    return window.localStorage.getItem('awardee_sidebar_collapsed') === '1'
  })
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev
      window.localStorage.setItem('awardee_sidebar_collapsed', next ? '1' : '0')
      return next
    })
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/')
  }

  // Pembeli "Akses Database STUDY PLANNER" saja (tanpa langganan bulanan) tidak boleh masuk member area penuh:
  // arahkan ke corong khusus /planner. Pengecekan hanya untuk akun tier gratis.
  const [liteChecked, setLiteChecked] = useState(false)
  useEffect(() => {
    if (loading || !user) return
    if ((user.tier || 'free') !== 'free') { setLiteChecked(true); return }
    let cancelled = false
    ;(async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (!session) { setLiteChecked(true); return }
        const r = await fetch('/api/study-planner/db?mode=access', { headers: { Authorization: `Bearer ${session.access_token}` } })
        const j = r.ok ? await r.json() : null
        if (!cancelled && j?.lite) { router.replace('/planner'); return }
      } catch {}
      if (!cancelled) setLiteChecked(true)
    })()
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user])

  if (loading || !liteChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-off">
        <div className="text-muted text-sm">Memuat AWARDEE APP...</div>
      </div>
    )
  }

  const tier = user?.tier || 'free'

  function renderNavItems(onNavClick?: () => void) {
    return (
      <nav className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href
          const locked = !canAccess(tier, item.tier)
          return (
            <Link
              key={item.href}
              href={locked ? '/dashboard#upgrade' : item.href}
              onClick={onNavClick}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                active
                  ? 'bg-off text-navy'
                  : locked
                  ? 'text-muted hover:bg-off'
                  : 'text-muted hover:bg-off hover:text-ink'
              }`}
            >
              <span className="text-lg">{item.icon}</span>
              <span className="flex-1">{item.label}</span>
              {locked && item.tier && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-700 font-semibold">
                  {TIER_LABEL[item.tier].toUpperCase()}
                </span>
              )}
            </Link>
          )
        })}
      </nav>
    )
  }

  function renderSidebarFooter() {
    return (
      <div className="p-4 mt-auto border-t border-hairline w-64">
        <div className="flex items-center justify-between px-2 mb-3">
          <div className="min-w-0">
            <div className="text-sm font-medium text-ink truncate">{user?.name}</div>
            <div className="text-xs text-muted truncate">{user?.email}</div>
          </div>
          <span className={`text-[10px] font-bold px-2 py-1 rounded-full ${TIER_COLOR[tier]}`}>
            {TIER_LABEL[tier]}
          </span>
        </div>
        <Link href="/feedback" className="block text-sm text-muted hover:text-ink px-2 py-1.5 transition-colors">
          💬 Beri masukan
        </Link>
        <button
          onClick={handleLogout}
          className="w-full text-left text-sm text-muted hover:text-ink px-2 py-1.5 transition-colors"
        >
          Keluar
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-off lg:flex">
      {/* Mobile top bar */}
      <div className="lg:hidden flex items-center justify-between bg-white border-b border-hairline px-4 py-3 sticky top-0 z-40">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-navy flex items-center justify-center text-white font-bold text-sm">A</div>
          <span className="font-bold text-ink text-sm">AWARDEE APP</span>
        </Link>
        <button onClick={() => setMenuOpen(!menuOpen)} className="text-muted p-1">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
            {menuOpen ? (
              <path fillRule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" />
            ) : (
              <path fillRule="evenodd" d="M3 6.75A.75.75 0 013.75 6h16.5a.75.75 0 010 1.5H3.75A.75.75 0 013 6.75zM3 12a.75.75 0 01.75-.75h16.5a.75.75 0 010 1.5H3.75A.75.75 0 013 12zm0 5.25a.75.75 0 01.75-.75h16.5a.75.75 0 010 1.5H3.75a.75.75 0 01-.75-.75z" />
            )}
          </svg>
        </button>
      </div>

      {/* Desktop sidebar — collapsible via toggle button */}
      <div className="hidden lg:block relative">
        <aside className={`${collapsed ? 'lg:w-0' : 'lg:w-64'} bg-white border-r border-hairline lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto overflow-x-hidden transition-all duration-200`}>
          <div className="p-4 w-64">
            <Link href="/dashboard" className="flex items-center gap-2 mb-6 px-2">
              <div className="w-9 h-9 rounded-xl bg-navy flex items-center justify-center text-white font-bold">A</div>
              <div>
                <div className="font-bold text-ink text-sm leading-tight">AWARDEE APP</div>
                <div className="text-[10px] text-muted leading-tight">v{APP_VERSION} · by Awardee.id</div>
              </div>
            </Link>
            {renderNavItems()}
          </div>
          {renderSidebarFooter()}
        </aside>

        <button
          onClick={toggleCollapsed}
          title={collapsed ? 'Tampilkan menu' : 'Sembunyikan menu'}
          style={{ left: collapsed ? -12 : 244 }}
          className="fixed top-6 z-40 w-6 h-6 rounded-full bg-white border border-hairline shadow-sm flex items-center justify-center text-muted hover:text-ink transition-[left] duration-200"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className={`w-3.5 h-3.5 transition-transform ${collapsed ? 'rotate-180' : ''}`}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>

      {/* Mobile sidebar — opened via hamburger, closes on nav click */}
      <aside className={`${menuOpen ? 'block' : 'hidden'} lg:hidden w-full bg-white border-r border-hairline`}>
        <div className="p-4">{renderNavItems(() => setMenuOpen(false))}</div>
        {renderSidebarFooter()}
      </aside>

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <QuotaHeader userName={user?.name} />
        {pathname !== '/dashboard' && (
          <div className="px-4 lg:px-8 pt-4">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              Kembali
            </button>
          </div>
        )}
        <main className="flex-1 min-w-0">{children}</main>
      </div>

      <FloatingChat />
      <ScrollToTop />
    </div>
  )
}
