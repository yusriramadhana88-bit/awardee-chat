import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { loadEnvKey } from '@/lib/env'
import { feedbackEmail } from '@/lib/feedback-email'
import { sendMonitorEmail } from '@/lib/email'
import { createPasswordLink } from '@/lib/auth-links'
import { LYNK_MEMBERSHIP_LINKS } from '@/lib/payment-links'
import { MEMBER_BASE_URL } from '@/lib/auth-links'

// Pemantau harian (vercel.json, 01:00 UTC = 08:00 WIB). Menutup masalah client yang paling sering terjadi
// tanpa menunggu laporan manual, dan hanya melapor ke admin bila ada yang butuh keputusan manusia.
// 1) Akun berbayar yang belum pernah login (>=24 jam) -> kirim ulang link buat password (maks 2x).
// 2) Tier habis <=3 hari -> email pengingat + link perpanjang (sekali per masa aktif).
// 3) Kegagalan webhook lynk 25 jam terakhir -> ringkasan ke admin.
export const maxDuration = 60

const ADMIN_EMAIL = 'yusri.ramadhana88@gmail.com'
const FB_V2_SEND_AT = '2026-12-25T00:00:00Z'   // email masukan versi baru untuk penerima template lama
const FB_V2_OLD_BEFORE = '2026-12-18T00:00:00Z' // feedback_asked sebelum ini = menerima template lama
const TIER_LABEL: Record<string, string> = { starter: 'Starter', vip: 'VIP', vvip: 'VVIP' }

export async function GET(req: NextRequest) {
  const secret = loadEnvKey('CRON_SECRET')
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return new NextResponse('forbidden', { status: 403 })

  const db = createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, loadEnvKey('SUPABASE_SERVICE_ROLE_KEY'))
  const now = Date.now()
  const report: string[] = []
  let pwSent = 0, expSent = 0

  // Profil berbayar (tier != free)
  const { data: paid } = await db.from('profiles').select('id, subscription_tier, subscription_expires_at').neq('subscription_tier', 'free')
  const paidMap = new Map((paid ?? []).map((p: any) => [p.id, p]))

  // Pengguna auth (dipaginasi, cukup untuk skala ini)
  const users: any[] = []
  for (let page = 1; page <= 20; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 })
    if (error || !data?.users?.length) break
    users.push(...data.users)
    if (data.users.length < 200) break
  }

  // 0) Aktivasi akses terjadwal (undangan mentee): pada/ setelah tanggal mulai -> set tier + masa berlaku
  let activated = 0
  for (const u of users) {
    const g = u.app_metadata?.scheduled_grant
    if (!g || g.done || new Date(g.start).getTime() > now) continue
    const { error } = await db.from('profiles').update({ subscription_tier: g.tier, subscription_expires_at: g.end }).eq('id', u.id)
    if (error) { report.push(`Gagal mengaktifkan akses terjadwal ${u.email}: ${error.message}`); continue }
    u.app_metadata = { ...(u.app_metadata ?? {}), scheduled_grant: { ...g, done: true } }
    await db.auth.admin.updateUserById(u.id, { app_metadata: u.app_metadata })
    if (u.email) await sendMonitorEmail(u.email, `Akses ${TIER_LABEL[g.tier] ?? g.tier} kamu sudah aktif 🎉`,
      `<h2 style="color:#0f172a;">Akses penuhmu sudah aktif</h2><p>Mulai hari ini semua fitur paket <strong>${TIER_LABEL[g.tier] ?? g.tier}</strong> terbuka sampai <strong>${new Date(g.end).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })}</strong>: Chat AI Den Dhana, Scholarship Tracker, Learning Modules, Essay Workshop, CV Analyzer, Kalender & IELTS. Mulai dari Dashboard, dan kalau ada yang membingungkan, tulis di halaman masukan supaya kami perbaiki.`,
      { label: 'Buka AWARDEE APP', url: `${MEMBER_BASE_URL}/dashboard` })
    activated++
  }
  if (activated) report.push(`${activated} akses terjadwal diaktifkan.`)

  // Daftar pengguna yang sudah pernah memberi masukan (jangan diminta lagi)
  const { data: fbDone } = await db.from('user_feedback').select('user_id, email')
  const gaveFb = new Set<string>((fbDone ?? []).flatMap((f: any) => [f.user_id, f.email?.toLowerCase()].filter(Boolean)))
  const { data: admins } = await db.from('profiles').select('id').eq('is_admin', true)
  const adminIds = new Set((admins ?? []).map((a: any) => a.id))
  let fbSent = 0, fbV2 = 0

  for (const u of users) {
    const prof: any = paidMap.get(u.id)
    if (!u.email) continue
    const mon = (u.app_metadata?.monitor ?? {}) as { pw_reminders?: number; pw_last?: string; expiry_notice?: string; first_login?: string; feedback_asked?: string }
    let changed = false

    // Minta masukan 7 hari setelah login pertama (login pertama = saat pertama kali terlihat sudah login; akurasi +-1 hari)
    if (u.last_sign_in_at && !mon.first_login) { mon.first_login = u.last_sign_in_at; changed = true }
    if (mon.first_login && !mon.feedback_asked && fbSent < 20 && !adminIds.has(u.id) && !gaveFb.has(u.id) && !gaveFb.has(u.email.toLowerCase())) {
      const days = (now - new Date(mon.first_login).getTime()) / 86400e3
      if (days >= 7 && days <= 45) {
        const fe = feedbackEmail({ userId: u.id, name: String(u.user_metadata?.name ?? ''), tier: prof?.subscription_tier ?? 'free' })
        const ok = await sendMonitorEmail(u.email, fe.subject, fe.html)
        if (ok) { mon.feedback_asked = new Date().toISOString(); fbSent++; changed = true }
      }
    }
    // Kirim ulang versi baru (pilihan ganda + kode unik) ke penerima template lama, mulai 25 Des 2026 08:00 WIB
    if (mon.feedback_asked && mon.feedback_asked < FB_V2_OLD_BEFORE && !(mon as any).feedback_v2 && now >= Date.parse(FB_V2_SEND_AT)
      && fbSent < 20 && !adminIds.has(u.id) && !gaveFb.has(u.id) && !gaveFb.has(u.email.toLowerCase())) {
      const expired = !!prof?.subscription_expires_at && new Date(prof.subscription_expires_at).getTime() < now
      const fe = feedbackEmail({ userId: u.id, name: String(u.user_metadata?.name ?? ''), tier: prof?.subscription_tier ?? 'free', expired })
      const ok = await sendMonitorEmail(u.email, fe.subject, fe.html)
      if (ok) { (mon as any).feedback_v2 = new Date().toISOString(); fbSent++; fbV2++; changed = true }
    }
    if (!prof) {
      if (changed) await db.auth.admin.updateUserById(u.id, { app_metadata: { ...(u.app_metadata ?? {}), monitor: mon } })
      continue
    }

    // 1) Belum pernah login
    const age = now - new Date(u.created_at).getTime()
    const lastTry = mon.pw_last ? now - new Date(mon.pw_last).getTime() : Infinity
    if (!u.last_sign_in_at && age >= 24 * 3600e3 && age <= 14 * 24 * 3600e3 && (mon.pw_reminders ?? 0) < 2 && lastTry >= 24 * 3600e3) {
      const url = await createPasswordLink(db as any, u.email)
      if (url) {
        const ok = await sendMonitorEmail(u.email, 'Akun AWARDEE APP kamu sudah siap, tinggal buat password',
          `<h2 style="color:#0f172a;">Akunmu sudah aktif 🎉</h2><p>Paket <strong>${TIER_LABEL[prof.subscription_tier] ?? prof.subscription_tier}</strong> kamu sudah aktif, tapi kamu belum pernah masuk. Klik tombol di bawah untuk membuat password. Link berlaku 1 jam; kalau sudah kedaluwarsa, buka halaman tersebut lalu masukkan emailmu untuk minta link baru. Gunakan email yang paling baru saja.</p>`,
          { label: 'Buat password & masuk', url })
        if (ok) { pwSent++; mon.pw_reminders = (mon.pw_reminders ?? 0) + 1; mon.pw_last = new Date().toISOString(); changed = true }
      }
    }

    // 2) Tier hampir habis
    const exp = prof.subscription_expires_at ? new Date(prof.subscription_expires_at).getTime() : 0
    if (exp && exp > now && exp - now <= 3 * 24 * 3600e3 && !(mon as any).complimentary && mon.expiry_notice !== prof.subscription_expires_at) {
      const tier = (prof.subscription_tier as 'starter' | 'vip' | 'vvip')
      const label = new Date(exp).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
      const ok = await sendMonitorEmail(u.email, `Paket ${TIER_LABEL[tier] ?? tier} kamu berakhir ${label}`,
        `<h2 style="color:#0f172a;">Paketmu segera berakhir</h2><p>Paket <strong>${TIER_LABEL[tier] ?? tier}</strong> kamu aktif sampai <strong>${label}</strong>. Perpanjang sebelum tanggal itu supaya tracker, modul, dan fitur lainnya tetap terbuka. Pakai email yang sama dengan akunmu saat bayar, dan akses akan otomatis diperpanjang.</p>`,
        LYNK_MEMBERSHIP_LINKS[tier] ? { label: 'Perpanjang paket', url: LYNK_MEMBERSHIP_LINKS[tier] } : undefined)
      if (ok) { expSent++; mon.expiry_notice = prof.subscription_expires_at; changed = true }
    }

    if (changed) await db.auth.admin.updateUserById(u.id, { app_metadata: { ...(u.app_metadata ?? {}), monitor: mon } })
  }

  // 3) Kegagalan webhook
  const since = new Date(now - 25 * 3600e3).toISOString()
  const { data: fails } = await db.from('lynk_webhook_log').select('status, customer_email, item_title, error, created_at')
    .in('status', ['unmatched_user', 'unmatched_product', 'update_failed']).gte('created_at', since).limit(20)
  if (fails?.length) report.push(`${fails.length} pembayaran lynk gagal diproses otomatis:<br>` + fails.map((f: any) => `• ${f.customer_email ?? '-'} — ${f.item_title} — ${f.status}: ${f.error ?? ''}`).join('<br>'))
  const { count: freeCodes } = await db.from('feedback_discount_codes').select('code', { count: 'exact', head: true }).is('assigned_at', null)
  if ((freeCodes ?? 0) < 20) report.push(`⚠️ Stok kode diskon feedback tinggal ${freeCodes ?? 0}. Buat kode unik baru di lynk (Vouchers → Diskon Feedback 20% kode unik) lalu minta Claude memasukkannya ke tabel feedback_discount_codes.`)
  const { data: fb } = await db.from('user_feedback').select('rating, area, liked, confusing, suggestion, email, tier, created_at').gte('created_at', new Date(now - 25 * 3600e3).toISOString()).order('created_at', { ascending: false }).limit(15)
  if (fb?.length) report.push(`${fb.length} masukan pengguna baru:<br>` + fb.map((f: any) => `• ${'★'.repeat(f.rating)} [${f.area ?? '-'}] ${f.email ?? 'anonim'}${f.tier ? ' (' + f.tier + ')' : ''}<br>&nbsp;&nbsp;+ ${f.liked ?? '-'}<br>&nbsp;&nbsp;− ${f.confusing ?? '-'}<br>&nbsp;&nbsp;→ ${f.suggestion ?? '-'}`).join('<br>'))
  if (fbSent - fbV2) report.push(`${fbSent - fbV2} pengguna diminta memberi masukan (7 hari setelah login pertama).`)
  if (fbV2) report.push(`${fbV2} penerima email masukan lama dikirimi versi baru (pilihan ganda + kode diskon unik).`)
  if (pwSent) report.push(`${pwSent} client belum pernah login dan sudah dikirimi ulang link buat password.`)
  if (expSent) report.push(`${expSent} client diingatkan paketnya hampir habis.`)

  if (report.length) await sendMonitorEmail(ADMIN_EMAIL, 'Laporan pemantau AWARDEE APP', `<h2 style="color:#0f172a;">Laporan harian</h2><p>${report.join('</p><p>')}</p>`)
  return NextResponse.json({ ok: true, pwSent, expSent, failures: fails?.length ?? 0 })
}
