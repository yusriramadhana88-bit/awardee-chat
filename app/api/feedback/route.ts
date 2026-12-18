import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { loadEnvKey } from '@/lib/env'
import { sendMonitorEmail } from '@/lib/email'
import { FEATURES, TARGETS, STAGES, DEADLINES, buildFunnel, verifyFeedbackKey, FEEDBACK_DISCOUNT_PCT } from '@/lib/feedback-funnel'

const db = () => createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, loadEnvKey('SUPABASE_SERVICE_ROLE_KEY'))
const pickMany = (v: unknown, allowed: readonly string[]) => Array.isArray(v) ? Array.from(new Set(v.filter((x) => allowed.includes(x)))).slice(0, 12) : []
const pickOne = (v: unknown, allowed: readonly string[]) => (allowed.includes(v as string) ? (v as string) : null)
const clip = (v: unknown, n = 1500) => String(v ?? '').trim().slice(0, n) || null

async function identify(req: NextRequest, k: unknown) {
  const s = db()
  const token = req.headers.get('Authorization')?.replace('Bearer ', '')
  if (token) {
    const { data } = await s.auth.getUser(token)
    if (data?.user) return { userId: data.user.id, email: data.user.email ?? null }
  }
  const id = verifyFeedbackKey(k)
  if (id) {
    const { data } = await s.auth.admin.getUserById(id)
    if (data?.user) return { userId: id, email: data.user.email ?? null }
  }
  return { userId: null as string | null, email: null as string | null }
}

// Masukan pengguna (pilihan ganda) -> simpan -> kembalikan funnel penawaran personal.
export async function POST(req: NextRequest) {
  let b: any
  try { b = await req.json() } catch { return NextResponse.json({ ok: false }, { status: 400 }) }
  const rating = Number(b.rating)
  const most_useful = pickMany(b.most_useful, FEATURES)
  const improve = pickMany(b.improve, FEATURES)
  const least_needed = pickMany(b.least_needed, [...FEATURES, 'Semua terpakai'])
  const target = pickOne(b.target, TARGETS), stage = pickOne(b.stage, STAGES), deadline_window = pickOne(b.deadline_window, DEADLINES)
  if (!(rating >= 1 && rating <= 5) || !most_useful.length || !improve.length || !least_needed.length || !stage)
    return NextResponse.json({ ok: false, error: 'Lengkapi semua pertanyaan pilihan dulu ya.' }, { status: 400 })

  const s = db()
  const who = await identify(req, b.k)
  let email = who.email ?? clip(b.email, 120)
  let tier: string | null = ['free', 'starter', 'vip', 'vvip'].includes(b.tier) ? b.tier : null
  if (who.userId) {
    const { data: p } = await s.from('profiles').select('subscription_tier').eq('id', who.userId).maybeSingle()
    tier = p?.subscription_tier ?? tier
  }
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return NextResponse.json({ ok: false, error: 'Isi email akunmu dulu ya, kode diskon terikat ke email itu.' }, { status: 400 })
  email = email.toLowerCase()
  // Kode unik sekali pakai, 1 per akun/email (akun yang sama selalu dapat kode yang sama)
  const { data: code } = await s.rpc('claim_feedback_code', { p_user: who.userId, p_email: email })
  const critique = clip(b.critique)
  const { data: row, error } = await s.from('user_feedback').insert({
    user_id: who.userId, email, tier, rating, area: improve[0] ?? null,
    most_useful, improve, least_needed, target, stage, deadline_window, critique,
    liked: most_useful.join(', '), confusing: improve.join(', '), suggestion: critique, discount_code: code ?? null,
  }).select('id').single()
  if (error) return NextResponse.json({ ok: false, error: 'Gagal menyimpan, coba lagi.' }, { status: 500 })

  const funnel = await buildFunnel(s, who.userId, tier, { target: target ?? undefined, stage, deadline_window: deadline_window ?? undefined, improve, most_useful })
  funnel.code = code ?? ''
  funnel.email = email

  const esc = (v: unknown) => String(v ?? '-').replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c] as string))
  await Promise.all([
    // Kabari admin seketika
    sendMonitorEmail('yusri.ramadhana88@gmail.com', `Masukan baru ${'★'.repeat(rating)} (${tier ?? 'tanpa tier'}) — ${target ?? '-'} / ${stage}`,
      `<h2 style="color:#0f172a;">Masukan baru masuk</h2><p><strong>${esc(email ?? 'anonim')}</strong> · tier ${esc(tier)} · ${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}</p>
      <p><strong>Target/tahap/deadline:</strong> ${esc(target)} · ${esc(stage)} · ${esc(deadline_window)}</p>
      <p><strong>Paling bermanfaat:</strong> ${esc(most_useful.join(', '))}</p><p><strong>Perlu ditingkatkan:</strong> ${esc(improve.join(', '))}</p>
      <p><strong>Paling tidak dibutuhkan:</strong> ${esc(least_needed.join(', '))}</p><p><strong>Kritik & saran:</strong> ${esc(critique)}</p>
      <p><strong>Kode diskon:</strong> ${esc(code ?? 'STOK KODE HABIS — buat kode unik baru di lynk')}</p><p><strong>Penawaran pertama:</strong> ${esc(funnel.offers[0]?.title)}</p>`).catch(() => {}),
    // Kirim kode diskon pribadi ke user supaya tidak hilang
    code ? sendMonitorEmail(email, `Kode diskon ${FEEDBACK_DISCOUNT_PCT}% pribadimu: ${code}`,
      `<h2 style="color:#0f172a;">Terima kasih atas masukanmu 🙏</h2><p>Ini kode diskon <b>${FEEDBACK_DISCOUNT_PCT}%</b> khusus untukmu: <strong style="color:#0f172a;font-size:18px;letter-spacing:2px;">${code}</strong></p><p>Berlaku <b>satu kali</b> untuk paket Starter, VIP, atau VVIP (beli baru, perpanjang, atau upgrade), khusus akun <b>${esc(email)}</b>. Masukkan kode di kolom voucher saat checkout dan pakai email yang sama supaya akses aktif otomatis.</p><p style="font-size:13px;">Diskon tidak berlaku untuk Private Mentoring.</p>`,
      funnel.offers[0] ? { label: `${funnel.offers[0].title} — diskon ${FEEDBACK_DISCOUNT_PCT}%`, url: funnel.offers[0].url } : undefined).catch(() => {}) : Promise.resolve(),
  ])
  return NextResponse.json({ ok: true, id: row.id, funnel })
}

// Catat langkah funnel (klik ambil / tolak / private) untuk evaluasi konversi
export async function PATCH(req: NextRequest) {
  let b: any
  try { b = await req.json() } catch { return NextResponse.json({ ok: false }, { status: 400 }) }
  if (!/^[0-9a-f-]{36}$/.test(String(b.id)) || !['take', 'decline', 'private'].includes(b.action)) return NextResponse.json({ ok: false }, { status: 400 })
  const s = db()
  const { data } = await s.from('user_feedback').select('offer_log').eq('id', b.id).maybeSingle()
  const log = Array.isArray(data?.offer_log) ? data!.offer_log : []
  if (log.length < 30) await s.from('user_feedback').update({ offer_log: [...log, { a: b.action, o: clip(b.offer, 40), t: new Date().toISOString() }] }).eq('id', b.id)
  return NextResponse.json({ ok: true })
}
