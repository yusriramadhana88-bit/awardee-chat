import { NextRequest, NextResponse } from 'next/server'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { loadEnvKey } from '@/lib/env'

// Masukan pengguna (UX). Boleh tanpa login; bila ada token sesi, email & tier ikut tercatat.
export async function POST(req: NextRequest) {
  let b: any
  try { b = await req.json() } catch { return NextResponse.json({ ok: false }, { status: 400 }) }
  const rating = Number(b.rating)
  if (!(rating >= 1 && rating <= 5)) return NextResponse.json({ ok: false, error: 'Pilih penilaian 1–5 dulu ya.' }, { status: 400 })
  const clip = (v: unknown, n = 1500) => String(v ?? '').trim().slice(0, n) || null
  const db = createSupabaseClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, loadEnvKey('SUPABASE_SERVICE_ROLE_KEY'))

  let userId: string | null = null, email: string | null = clip(b.email, 120), tier: string | null = ['free', 'starter', 'vip', 'vvip'].includes(b.tier) ? b.tier : null
  const token = req.headers.get('Authorization')?.replace('Bearer ', '')
  if (token) {
    const { data } = await db.auth.getUser(token)
    if (data?.user) {
      userId = data.user.id; email = data.user.email ?? email
      const { data: p } = await db.from('profiles').select('subscription_tier').eq('id', userId).maybeSingle()
      tier = p?.subscription_tier ?? tier
    }
  }
  const { error } = await db.from('user_feedback').insert({
    user_id: userId, email, tier, rating, area: clip(b.area, 60),
    liked: clip(b.liked), confusing: clip(b.confusing), suggestion: clip(b.suggestion),
  })
  if (error) return NextResponse.json({ ok: false, error: 'Gagal menyimpan, coba lagi.' }, { status: 500 })
  return NextResponse.json({ ok: true })
}
