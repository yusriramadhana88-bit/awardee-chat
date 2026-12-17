import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import crypto from 'crypto'
import { loadEnvKey } from '@/lib/env'
import { createPasswordLink, MEMBER_BASE_URL } from '@/lib/auth-links'
import { sendMonitorEmail } from '@/lib/email'

// Link undangan member (mentee/klien khusus): GET cek kode, POST isi data diri -> akun dibuat otomatis,
// tier diberikan sesuai undangan (langsung bila sudah masuk masa mulai, atau terjadwal), email "buat password" terkirim.
const admin = () => createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, loadEnvKey('SUPABASE_SERVICE_ROLE_KEY'))
const TIER_LABEL: Record<string, string> = { starter: 'Starter', vip: 'VIP', vvip: 'VVIP' }
const RANK: Record<string, number> = { free: 0, starter: 1, vip: 2, vvip: 3 }
const fmt = (d: string | Date) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })

async function loadInvite(db: any, code: string) {
  const { data } = await db.from('member_invites').select('*').eq('code', code).maybeSingle()
  if (!data) return { error: 'Link tidak ditemukan. Periksa kembali link dari mentor kamu.' }
  if (data.uses >= data.max_uses) return { error: 'Link ini sudah dipakai. Kalau itu bukan kamu, hubungi mentor kamu.' }
  if (data.expires_at && new Date(data.expires_at) < new Date()) return { error: 'Link ini sudah kedaluwarsa. Minta link baru ke mentor kamu.' }
  return { invite: data }
}

function normalizePhone(raw: string) {
  let p = String(raw).replace(/[\s-]/g, '')
  if (p.startsWith('08')) p = '+62' + p.slice(1)
  else if (p.startsWith('8')) p = '+62' + p
  else if (!p.startsWith('+')) p = '+62' + p.replace(/^62/, '')
  return p
}

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code') ?? ''
  const r = await loadInvite(admin(), code)
  if ('error' in r) return NextResponse.json({ ok: false, error: r.error })
  const i = r.invite
  return NextResponse.json({ ok: true, tier: TIER_LABEL[i.tier] ?? i.tier, start: fmt(i.grant_start), end: fmt(i.grant_end) })
}

export async function POST(req: NextRequest) {
  const db = admin()
  let body: any
  try { body = await req.json() } catch { return NextResponse.json({ ok: false, error: 'Data tidak valid.' }, { status: 400 }) }
  const name = String(body.name ?? '').trim().slice(0, 80)
  const email = String(body.email ?? '').trim().toLowerCase()
  const phoneRaw = String(body.phone ?? '').trim()
  if (name.length < 2) return NextResponse.json({ ok: false, error: 'Nama lengkap wajib diisi.' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return NextResponse.json({ ok: false, error: 'Email belum valid.' }, { status: 400 })
  if (phoneRaw.replace(/\D/g, '').length < 9) return NextResponse.json({ ok: false, error: 'Nomor WhatsApp belum valid.' }, { status: 400 })
  const phone = normalizePhone(phoneRaw)

  const r = await loadInvite(db, String(body.code ?? ''))
  if ('error' in r) return NextResponse.json({ ok: false, error: r.error }, { status: 400 })
  const inv = r.invite

  // klaim 1 pemakaian secara atomik (cegah dipakai dua kali)
  const { data: claimed } = await db.from('member_invites').update({ uses: inv.uses + 1 }).eq('code', inv.code).eq('uses', inv.uses).select('id')
  if (!claimed?.length) return NextResponse.json({ ok: false, error: 'Link ini baru saja dipakai.' }, { status: 409 })
  const rollback = () => db.from('member_invites').update({ uses: inv.uses }).eq('code', inv.code)

  try {
    // cari akun yang sudah ada dengan email ini
    let userId: string | null = null
    for (let page = 1; page <= 20 && !userId; page++) {
      const { data } = await db.auth.admin.listUsers({ page, perPage: 200 })
      if (!data?.users?.length) break
      userId = data.users.find((u: any) => u.email?.toLowerCase() === email)?.id ?? null
      if (data.users.length < 200) break
    }
    if (!userId) {
      const { data: c, error } = await db.auth.admin.createUser({
        email, email_confirm: true, password: crypto.randomBytes(24).toString('base64url'), user_metadata: { name },
      })
      if (error || !c?.user) { await rollback(); return NextResponse.json({ ok: false, error: 'Gagal membuat akun. Coba lagi atau hubungi mentor kamu.' }, { status: 500 }) }
      userId = c.user.id
      for (let i = 0; i < 5; i++) { // tunggu trigger membuat profil
        const { data: p } = await db.from('profiles').select('id').eq('id', userId).maybeSingle()
        if (p) break
        await new Promise((res) => setTimeout(res, 400))
      }
    }

    // nomor HP: simpan bila tidak dipakai akun lain
    const { data: dup } = await db.from('profiles').select('id').eq('phone', phone).neq('id', userId).maybeSingle()
    const profPatch: Record<string, unknown> = {}
    if (!dup) profPatch.phone = phone

    // pemberian tier: langsung bila sudah masuk masa mulai, selain itu terjadwal (diaktifkan pemantau harian)
    const now = new Date()
    const start = new Date(inv.grant_start)
    const { data: cur } = await db.from('profiles').select('subscription_tier, subscription_expires_at').eq('id', userId).maybeSingle()
    const curOk = cur && (RANK[cur.subscription_tier] ?? 0) >= (RANK[inv.tier] ?? 0) && cur.subscription_expires_at && new Date(cur.subscription_expires_at) > new Date(inv.grant_end)
    const { data: au } = await db.auth.admin.getUserById(userId)
    const meta: any = { ...(au?.user?.app_metadata ?? {}), monitor: { ...(au?.user?.app_metadata?.monitor ?? {}), complimentary: true } }
    let activeNow = false
    if (!curOk) {
      if (start <= now) { profPatch.subscription_tier = inv.tier; profPatch.subscription_expires_at = inv.grant_end; activeNow = true }
      else meta.scheduled_grant = { tier: inv.tier, start: inv.grant_start, end: inv.grant_end, invite: inv.code }
    }
    if (Object.keys(profPatch).length) await db.from('profiles').update(profPatch).eq('id', userId)
    await db.auth.admin.updateUserById(userId, { app_metadata: meta, user_metadata: { ...(au?.user?.user_metadata ?? {}), name } })

    const url = await createPasswordLink(db as any, email)
    const tierName = TIER_LABEL[inv.tier] ?? inv.tier
    const when = activeNow
      ? `Akses <strong>${tierName}</strong> kamu sudah aktif sampai <strong>${fmt(inv.grant_end)}</strong>.`
      : `Akses <strong>${tierName}</strong> kamu akan aktif otomatis pada <strong>${fmt(inv.grant_start)}</strong> dan berlaku sampai <strong>${fmt(inv.grant_end)}</strong>. Sebelum itu kamu sudah bisa masuk, mengenal tampilannya, dan melengkapi profil.`
    await sendMonitorEmail(email, `Selamat datang di AWARDEE APP, ${name.split(' ')[0]}!`,
      `<h2 style="color:#0f172a;">Halo ${name.split(' ')[0]}, selamat bergabung 🎉</h2><p>Akun AWARDEE APP kamu sudah dibuat. ${when}</p>
       <p><strong>Langkah pertama:</strong> klik tombol di bawah untuk membuat password. Link berlaku 1 jam; kalau kedaluwarsa, buka halamannya lalu masukkan emailmu untuk minta link baru (gunakan email yang paling baru).</p>`,
      url ? { label: 'Buat password & masuk', url } : { label: 'Masuk ke AWARDEE APP', url: `${MEMBER_BASE_URL}/login` })
    await sendMonitorEmail(email, 'Satu permintaan kecil: bantu kami menyempurnakan AWARDEE APP',
      `<p>Kamu salah satu pengguna awal AWARDEE APP, jadi pengalamanmu sangat berharga. Setelah mencoba, ceritakan apa yang membantu, apa yang membingungkan, dan apa yang kamu harapkan. Hanya 1 menit dan tiap masukan kami baca.</p>`,
      { label: 'Beri masukan', url: `${MEMBER_BASE_URL}/feedback` })
    return NextResponse.json({ ok: true, active: activeNow, start: fmt(inv.grant_start), end: fmt(inv.grant_end), emailSent: !!url })
  } catch (e) {
    console.error('[join]', e)
    await rollback()
    return NextResponse.json({ ok: false, error: 'Terjadi kendala. Coba lagi sebentar lagi.' }, { status: 500 })
  }
}
