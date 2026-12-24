import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { loadEnvKey } from '@/lib/env'
import { sendPanduanEmail } from '@/lib/email'

// Formulir /panduan (tautan di bio sosmed): simpan nama, email, WA ke member_leads, lalu
// kirim Panduan Beasiswa 2027 lewat email. Ajakan daftar member area ada di dalam PDF.
const SOURCE = 'panduan-2027'
const MAX_KIRIM_PER_HARI = 3 // per alamat email, supaya formulir tidak bisa dipakai membanjiri inbox orang

function normalizePhone(raw: string) {
  const p = raw.replace(/[^\d+]/g, '')
  if (p.startsWith('+')) return p
  if (p.startsWith('62')) return '+' + p
  return '+62' + p.replace(/^0/, '')
}

const gagal = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status })

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    if (body.website) return NextResponse.json({ ok: true }) // jebakan bot: kolom ini tidak terlihat manusia

    const name = String(body.name ?? '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim()
    const email = String(body.email ?? '').trim().toLowerCase()
    const phone = normalizePhone(String(body.phone ?? ''))
    const utm = String(body.utm ?? '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40)

    if (name.length < 2 || name.length > 60 || /https?:|www\./i.test(name)) return gagal('Isi nama kamu dulu, ya.')
    if (email.length > 200 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[a-z]{2,}$/.test(email)) return gagal('Alamat emailnya belum lengkap. Coba cek lagi.')
    if (phone.startsWith('+62') ? !/^\+628\d{7,11}$/.test(phone) : !/^\+\d{8,15}$/.test(phone)) {
      return gagal('Nomor WhatsApp belum sesuai. Contoh: 081234567890.')
    }

    const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, loadEnvKey('SUPABASE_SERVICE_ROLE_KEY'))
    const sejak = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    const { count, error: hitungError } = await admin
      .from('member_leads')
      .select('id', { count: 'exact', head: true })
      .eq('email', email)
      .like('source', `${SOURCE}%`)
      .gte('created_at', sejak)
    if (hitungError) throw hitungError
    if ((count ?? 0) >= MAX_KIRIM_PER_HARI) {
      return gagal('Panduannya sudah kami kirim ke email ini. Cek juga folder Spam atau Promosi, ya.', 429)
    }

    const { error } = await admin.from('member_leads').insert({
      name, email, phone, source: utm ? `${SOURCE}:${utm}` : SOURCE,
    })
    if (error) throw error

    // Kalau email gagal, kontak tetap tersimpan dan halaman menampilkan tautan PDF langsung.
    const sent = await sendPanduanEmail(email, name.split(' ')[0])
    return NextResponse.json({ ok: true, sent })
  } catch (err) {
    console.error('[leads/panduan]', err)
    return gagal('Maaf, ada gangguan sebentar. Coba kirim lagi, ya.', 500)
  }
}
