'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function JoinPage() {
  const { code } = useParams<{ code: string }>()
  const [info, setInfo] = useState<{ tier: string; start: string; end: string } | null>(null)
  const [invalid, setInvalid] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<{ active: boolean; start: string; end: string } | null>(null)

  useEffect(() => {
    fetch(`/api/join?code=${encodeURIComponent(code)}`).then((r) => r.json()).then((d) => {
      if (d.ok) setInfo(d); else setInvalid(d.error || 'Link tidak valid.')
    }).catch(() => setInvalid('Tidak bisa memuat link. Periksa koneksi lalu muat ulang.'))
  }, [code])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const r = await fetch('/api/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, name, email, phone }) })
      const d = await r.json()
      if (d.ok) setDone(d); else setError(d.error || 'Terjadi kendala. Coba lagi.')
    } catch { setError('Koneksi bermasalah. Coba lagi.') }
    setLoading(false)
  }

  const input = 'w-full border border-hairline rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold'
  return (
    <div className="min-h-screen bg-off flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-xl bg-navy flex items-center justify-center text-white font-bold">A</div>
            <span className="font-bold text-ink">Awardee.id</span>
          </Link>
          <h1 className="text-xl font-bold text-ink">Selamat datang di AWARDEE APP</h1>
        </div>
        <div className="bg-white rounded-2xl border border-hairline p-6 shadow-sm">
          {done ? (
            <div className="text-center space-y-3 py-2">
              <div className="text-3xl">✅</div>
              <p className="text-sm font-medium text-ink">Akunmu sudah dibuat!</p>
              <p className="text-sm text-muted">Kami mengirim email berjudul <b>&quot;Selamat datang di AWARDEE APP&quot;</b> ke {email}. Klik tombol di dalamnya untuk membuat password, lalu masuk. Cek folder Spam bila belum terlihat.</p>
              <p className="text-sm text-muted">{done.active ? `Akses aktif sampai ${done.end}.` : `Akses penuhmu aktif otomatis pada ${done.start} sampai ${done.end}.`}</p>
            </div>
          ) : invalid ? (
            <p className="text-sm text-ink text-center py-4">{invalid}</p>
          ) : !info ? (
            <p className="text-sm text-muted text-center py-4">Memeriksa link...</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <p className="text-sm text-muted">Kamu diundang sebagai member <b className="text-ink">{info.tier}</b> ({info.start} – {info.end}). Isi data diri di bawah, akunmu langsung kami siapkan.</p>
              <div><label className="block text-sm font-medium text-ink mb-1">Nama lengkap</label><input className={input} value={name} onChange={(e) => setName(e.target.value)} required placeholder="Sesuai nama di dokumen beasiswa" /></div>
              <div><label className="block text-sm font-medium text-ink mb-1">Email aktif</label><input type="email" className={input} value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="email@kamu.com" /></div>
              <div><label className="block text-sm font-medium text-ink mb-1">Nomor WhatsApp</label><input type="tel" className={input} value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="0812 3456 7890" /></div>
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={loading} className="w-full bg-navy text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60">{loading ? 'Menyiapkan akun...' : 'Buat akunku'}</button>
              <p className="text-xs text-muted text-center">Datamu hanya dipakai untuk akun AWARDEE APP dan pendampinganmu.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
