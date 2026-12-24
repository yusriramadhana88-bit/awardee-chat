'use client'

import { useState } from 'react'
import Link from 'next/link'

const INPUT = 'w-full rounded-xl border border-[#12385C]/30 bg-white px-4 py-3 text-base text-[#12385C] placeholder:text-[#5B6B7A] focus:outline-none focus:ring-2 focus:ring-[#12385C]'

export default function PanduanForm({ pdf }: { pdf: string }) {
  const [state, setState] = useState<'isi' | 'kirim' | 'terkirim' | 'cadangan'>('isi')
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget))
    const utm = new URLSearchParams(window.location.search).get('utm_source') ?? ''
    setState('kirim')
    setError('')
    try {
      const res = await fetch('/api/leads/panduan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, utm }),
      })
      const json = await res.json()
      if (!json.ok) { setError(json.error); setState('isi'); return }
      setState(json.sent === false ? 'cadangan' : 'terkirim')
    } catch {
      setError('Koneksinya terputus. Coba kirim lagi, ya.')
      setState('isi')
    }
  }

  if (state === 'terkirim' || state === 'cadangan') {
    return (
      <div role="status" className="rounded-2xl bg-white p-6 mt-7 max-w-md">
        <h2 className="text-2xl font-extrabold">{state === 'terkirim' ? 'Cek emailmu, ya!' : 'Panduanmu siap dibuka'}</h2>
        {state === 'terkirim' ? (
          <p className="mt-2 break-words">Panduannya sudah kami kirim ke <b>{email}</b>. Kalau belum terlihat, cek folder Spam atau Promosi.</p>
        ) : (
          <>
            <p className="mt-2">Emailnya sedang tersendat, jadi buka langsung dari sini saja.</p>
            <a href={pdf} className="inline-block rounded-full bg-[#12385C] text-white font-bold px-7 py-3 mt-4">Buka panduan</a>
          </>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={submit} id="ambil" className="rounded-2xl bg-white p-5 md:p-6 mt-7 max-w-md space-y-3">
      <p className="font-bold text-lg">Isi ini, panduannya langsung kami kirim ke emailmu.</p>
      <label className="block"><span className="text-sm font-semibold">Nama</span>
        <input name="name" required minLength={2} maxLength={60} autoComplete="name" className={INPUT} /></label>
      <label className="block"><span className="text-sm font-semibold">Email</span>
        <input name="email" type="email" required maxLength={200} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={INPUT} /></label>
      <label className="block"><span className="text-sm font-semibold">Nomor WhatsApp aktif</span>
        <input name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="081234567890" className={INPUT} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {error && <p role="alert" className="text-sm font-semibold text-red-700">{error}</p>}
      <button disabled={state === 'kirim'} className="w-full rounded-full bg-[#12385C] text-white font-bold px-7 py-4 disabled:opacity-60">
        {state === 'kirim' ? 'Mengirim...' : 'Kirim panduannya, gratis'}
      </button>
      <p className="text-xs text-[#33475A]">Dengan mengirim, kamu setuju dihubungi Awardee.id lewat email dan WhatsApp soal beasiswa. Lihat <Link href="/privacy" className="underline">kebijakan privasi</Link>.</p>
    </form>
  )
}
