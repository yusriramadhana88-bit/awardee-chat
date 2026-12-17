'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'

const AREAS = ['Pendaftaran & login', 'Dashboard', 'Chat AI Den Dhana', 'Scholarship Tracker', 'Learning Modules', 'Essay / CV / Interview', 'Kalender & IELTS', 'Tampilan secara umum', 'Lainnya']

export default function FeedbackPage() {
  const [rating, setRating] = useState(0)
  const [area, setArea] = useState(AREAS[0])
  const [liked, setLiked] = useState('')
  const [confusing, setConfusing] = useState('')
  const [suggestion, setSuggestion] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!rating) { setError('Pilih penilaian 1–5 dulu ya.'); return }
    setLoading(true); setError('')
    try {
      const { data } = await createClient().auth.getSession()
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (data.session?.access_token) headers.Authorization = `Bearer ${data.session.access_token}`
      const r = await fetch('/api/feedback', { method: 'POST', headers, body: JSON.stringify({ rating, area, liked, confusing, suggestion, email, tier: new URLSearchParams(window.location.search).get('t') }) })
      const d = await r.json()
      if (d.ok) setDone(true); else setError(d.error || 'Gagal mengirim, coba lagi.')
    } catch { setError('Koneksi bermasalah. Coba lagi.') }
    setLoading(false)
  }

  const box = 'w-full border border-hairline rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold'
  return (
    <div className="min-h-screen bg-off flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-xl bg-navy flex items-center justify-center text-white font-bold">A</div>
            <span className="font-bold text-ink">Awardee.id</span>
          </Link>
          <h1 className="text-xl font-bold text-ink">Bantu kami menyempurnakan AWARDEE APP</h1>
          <p className="text-sm text-muted mt-1">1 menit saja. Setiap masukan dibaca dan jadi dasar perbaikan berikutnya.</p>
        </div>
        <div className="bg-white rounded-2xl border border-hairline p-6 shadow-sm">
          {done ? (
            <div className="text-center py-4 space-y-2"><div className="text-3xl">🙏</div><p className="text-sm font-medium text-ink">Terima kasih! Masukanmu sudah kami terima.</p><Link href="/dashboard" className="text-sm text-navy underline">Kembali ke aplikasi</Link></div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Seberapa mudah AWARDEE APP kamu pakai?</label>
                <div className="flex gap-2">{[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} dari 5`} className={`flex-1 py-3 rounded-xl border text-lg ${rating >= n ? 'bg-gold border-gold' : 'border-hairline bg-white'}`}>★</button>
                ))}</div>
                <div className="flex justify-between text-xs text-muted mt-1"><span>Sulit</span><span>Sangat mudah</span></div>
              </div>
              <div><label className="block text-sm font-medium text-ink mb-1">Bagian yang kamu maksud</label><select className={box} value={area} onChange={(e) => setArea(e.target.value)}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></div>
              <div><label className="block text-sm font-medium text-ink mb-1">Apa yang paling membantu?</label><textarea className={box} rows={2} value={liked} onChange={(e) => setLiked(e.target.value)} /></div>
              <div><label className="block text-sm font-medium text-ink mb-1">Apa yang membingungkan atau menghambat?</label><textarea className={box} rows={2} value={confusing} onChange={(e) => setConfusing(e.target.value)} /></div>
              <div><label className="block text-sm font-medium text-ink mb-1">Fitur atau perbaikan yang kamu harapkan</label><textarea className={box} rows={2} value={suggestion} onChange={(e) => setSuggestion(e.target.value)} /></div>
              <div><label className="block text-sm font-medium text-ink mb-1">Email (opsional, kalau mau kami balas)</label><input type="email" className={box} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={loading} className="w-full bg-navy text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60">{loading ? 'Mengirim...' : 'Kirim masukan'}</button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
