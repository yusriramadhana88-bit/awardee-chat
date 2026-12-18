// Funnel setelah feedback: ringkasan kebutuhan + urutan penawaran (diskon 20%) + penutup Private Mentoring.
import { createHmac } from 'crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import { loadEnvKey } from './env'
import { LYNK_MEMBERSHIP_LINKS } from './payment-links'
import { TIER_PRICE_PROMO_IDR } from './tier'

import { FEEDBACK_DISCOUNT_CODE, FEEDBACK_DISCOUNT_PCT } from './feedback-constants'
export * from './feedback-constants'

type PaidTier = 'starter' | 'vip' | 'vvip'
const RANK: Record<string, number> = { free: 0, starter: 1, vip: 2, vvip: 3 }
// Harga yang benar-benar tampil di checkout lynk (saat ini harga promo) — ubah bersama harga produk lynk
const PRICE: Record<PaidTier, number> = TIER_PRICE_PROMO_IDR
const NAME: Record<PaidTier, string> = { starter: 'Starter', vip: 'VIP', vvip: 'VVIP' }
const PERKS: Record<PaidTier, string[]> = {
  starter: ['20 chat AI per hari', 'Scholarship Tracker untuk semua aplikasimu', 'Learning Modules & kuis', 'Checklist Dokumen & Achievements'],
  vip: ['50 chat AI per hari', 'Semua fitur Starter', 'Kalender Beasiswa & IELTS Tracker', 'CV Analyzer 3x/bulan'],
  vvip: ['Chat AI tanpa batas', 'Semua fitur VIP', 'Essay Workshop + kritik AI GALI DIRI', 'CV Analyzer tanpa batas'],
}

// Link pribadi di email: /feedback?k=<userId>.<sig> supaya ringkasan progres bisa dipersonalisasi tanpa login
function sig(id: string) { return createHmac('sha256', loadEnvKey('SUPABASE_SERVICE_ROLE_KEY')).update('fb:' + id).digest('hex').slice(0, 20) }
export function feedbackKey(userId: string) { return `${userId}.${sig(userId)}` }
export function verifyFeedbackKey(k: unknown): string | null {
  const [id, s] = String(k ?? '').split('.')
  return id && s && /^[0-9a-f-]{36}$/.test(id) && sig(id) === s ? id : null
}

const rp = (n: number) => 'Rp' + n.toLocaleString('id-ID')
const fmtDate = (d: string | Date) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })

export type Answers = { target?: string; stage?: string; deadline_window?: string; improve?: string[]; most_useful?: string[] }
import type { Offer, Funnel } from './feedback-constants'

export async function buildFunnel(db: SupabaseClient, userId: string | null, hintTier: string | null, a: Answers): Promise<Funnel> {
  let tier = hintTier && RANK[hintTier] !== undefined ? hintTier : 'free'
  let name: string | null = null, expires: string | null = null
  const summary: string[] = []
  const signals = { essay: false, ielts: false, cv: false, calendar: false, chatCap: false, tracker: false, interview: false }

  if (a.target && a.target !== 'Belum tahu') summary.push(`Target: <b>${a.target}</b>${a.stage ? `, tahap <b>${a.stage.toLowerCase()}</b>` : ''}${a.deadline_window && a.deadline_window !== 'Belum tahu' ? `, deadline <b>${a.deadline_window.toLowerCase()}</b> lagi` : ''}.`)
  else if (a.stage) summary.push(`Tahap persiapanmu: <b>${a.stage.toLowerCase()}</b>.`)

  if (userId) {
    const [prof, apps, scores, essays, lpdpRev, cv, usage, lessons] = await Promise.all([
      db.from('profiles').select('name, subscription_tier, subscription_expires_at').eq('id', userId).maybeSingle(),
      db.from('scholarship_applications').select('name, deadline, overall_progress, status').eq('user_id', userId),
      db.from('test_scores').select('test_type, overall_score, is_target, test_date').eq('user_id', userId),
      db.from('essay_drafts').select('id', { count: 'exact', head: true }).eq('user_id', userId),
      db.from('lpdp_essay_reviews').select('id', { count: 'exact', head: true }).eq('user_id', userId),
      db.from('cv_analyses').select('id', { count: 'exact', head: true }).eq('user_id', userId),
      db.from('daily_usage').select('date, count').eq('user_id', userId),
      db.from('user_lesson_progress').select('id', { count: 'exact', head: true }).eq('user_id', userId),
    ])
    const p: any = prof.data
    if (p) {
      name = (p.name || '').split(' ')[0] || null
      const exp = p.subscription_expires_at ? new Date(p.subscription_expires_at) : null
      tier = p.subscription_tier && (p.subscription_tier === 'free' || (exp && exp > new Date())) ? p.subscription_tier : 'free'
      if (exp && tier !== 'free') expires = fmtDate(exp)
    }
    const list = (apps.data ?? []) as any[]
    if (list.length) {
      signals.tracker = true
      const upcoming = list.filter((x) => x.deadline && new Date(x.deadline) >= new Date()).sort((x, y) => +new Date(x.deadline) - +new Date(y.deadline))
      const avg = Math.round(list.reduce((s, x) => s + (x.overall_progress ?? 0), 0) / list.length)
      summary.push(`Kamu melacak <b>${list.length} aplikasi</b> dengan rata-rata progres <b>${avg}%</b>${upcoming[0] ? `; terdekat <b>${upcoming[0].name}</b> (deadline ${fmtDate(upcoming[0].deadline)})` : ''}.`)
      if (avg < 60) signals.essay = true
    }
    const sc = (scores.data ?? []) as any[]
    const latest = sc.filter((s) => !s.is_target).sort((x, y) => +new Date(y.test_date ?? 0) - +new Date(x.test_date ?? 0))[0]
    const target = sc.find((s) => s.is_target)
    if (latest && target && Number(latest.overall_score) < Number(target.overall_score)) { summary.push(`Skor ${latest.test_type ?? 'IELTS'} terakhir <b>${latest.overall_score}</b>, target <b>${target.overall_score}</b>.`); signals.ielts = true }
    else if (latest) summary.push(`Skor ${latest.test_type ?? 'IELTS'} terakhir: <b>${latest.overall_score}</b>.`)
    const essayN = (essays.count ?? 0) + (lpdpRev.count ?? 0)
    if (essayN) summary.push(`Sudah <b>${essayN} essay</b> diulas AI.`)
    if (cv.count) summary.push(`CV sudah dianalisis <b>${cv.count}x</b>.`)
    if (lessons.count) summary.push(`<b>${lessons.count} lesson</b> sudah kamu selesaikan.`)
    const cap = { free: 5, starter: 20, vip: 50, vvip: 999 }[tier] ?? 5
    const capped = ((usage.data ?? []) as any[]).filter((d) => d.count >= cap).length
    if (capped) { summary.push(`Kamu <b>${capped} hari</b> mentok batas chat harian (${cap}/hari).`); signals.chatCap = true }
  }

  // Sinyal dari jawaban kuesioner
  const want = new Set([...(a.improve ?? []), ...(a.most_useful ?? [])])
  if (a.stage === 'Menulis essay' || want.has('Essay Workshop')) signals.essay = true
  if (a.stage === 'Menyiapkan dokumen & IELTS' || want.has('IELTS Tracker')) signals.ielts = true
  if (want.has('CV Analyzer')) signals.cv = true
  if (want.has('Kalender Beasiswa') || a.stage === 'Baru mulai cari info') signals.calendar = true
  if (a.stage === 'Persiapan interview') signals.interview = true
  const urgent = a.deadline_window === 'Kurang dari 1 bulan' || a.deadline_window === '1–3 bulan'

  const needs: string[] = []
  if (signals.essay) needs.push('Essay yang tajam dan sesuai karakter beasiswa: kritik AI GALI DIRI di Essay Workshop.')
  if (signals.ielts) needs.push('Mengejar skor bahasa: IELTS Tracker untuk memantau jarak ke target.')
  if (signals.cv) needs.push('CV yang lolos seleksi administrasi: CV Analyzer.')
  if (signals.calendar) needs.push('Tidak ketinggalan pembukaan & deadline: Kalender Beasiswa.')
  if (signals.chatCap) needs.push('Kuota chat lebih besar supaya konsultasi tidak terputus.')
  if (signals.interview) needs.push('Latihan interview yang terarah, idealnya didampingi langsung.')
  if (!needs.length) needs.push('Struktur persiapan dari nol: tracker, checklist dokumen, dan modul belajar.')
  if (urgent) needs.push('Deadline sudah dekat: butuh akses penuh sekarang, bukan nanti.')

  // Tier yang direkomendasikan
  let rec: PaidTier = signals.essay || signals.interview || (urgent && signals.cv) ? 'vvip' : signals.ielts || signals.cv || signals.calendar || signals.chatCap ? 'vip' : 'starter'
  if (RANK[rec] < RANK[tier]) rec = tier as PaidTier

  const mk = (t: PaidTier): Offer => {
    const kind: Offer['kind'] = tier === t ? 'renew' : RANK[t] > RANK[tier] && tier !== 'free' ? 'upgrade' : 'new'
    const title = kind === 'renew' ? `Perpanjang ${NAME[t]} 30 hari` : kind === 'upgrade' ? `Naik ke ${NAME[t]}` : `Mulai ${NAME[t]}`
    const reason = t === rec
      ? `Paling sesuai dengan kebutuhanmu saat ini${kind === 'renew' && expires ? `; paketmu berakhir ${expires}, perpanjangan ditambahkan dari sisa masa aktif` : ''}.`
      : kind === 'renew' ? `Tetap di ${NAME[t]} supaya progresmu tidak terputus${expires ? ` (berakhir ${expires})` : ''}.`
      : RANK[t] < RANK[rec] ? `Pilihan lebih ringan untuk tetap bergerak.` : `Akses lebih lengkap untuk tahap berikutnya.`
    return { kind, tier: t, title, reason, perks: PERKS[t], price: rp(PRICE[t]), discounted: rp(Math.round(PRICE[t] * (100 - FEEDBACK_DISCOUNT_PCT) / 100)), url: LYNK_MEMBERSHIP_LINKS[t] }
  }
  // Urutan: rekomendasi -> tier terdekat darinya (yang lebih murah dulu bila sama dekat); tidak pernah turun di bawah tier aktif
  const pool = (['starter', 'vip', 'vvip'] as PaidTier[]).filter((t) => t !== rec && RANK[t] >= RANK[tier])
    .sort((x, y) => Math.abs(RANK[x] - RANK[rec]) - Math.abs(RANK[y] - RANK[rec]) || RANK[x] - RANK[y])
  const offers = [mk(rec), ...pool.map(mk)]

  return { name, tier, expiresLabel: expires, summary, needs, offers, code: FEEDBACK_DISCOUNT_CODE }
}
