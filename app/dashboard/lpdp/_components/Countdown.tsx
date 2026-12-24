'use client'

import { useEffect, useState } from 'react'
import { LPDP_SEASON } from '@/lib/lpdp-requirements'

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })

export default function Countdown() {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 60_000)
    return () => clearInterval(t)
  }, [])

  if (!now) return null

  const { label, opensAt, closesAt, checkedAt } = LPDP_SEASON
  const diffMs = closesAt ? new Date(closesAt).getTime() - now.getTime() : 0

  if (closesAt && diffMs > 0) {
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24)
    const notOpen = opensAt && now < new Date(opensAt)
    return (
      <div className="bg-red-600 text-white text-center text-sm font-semibold py-2.5 px-4 rounded-xl mb-4 sticky top-0 z-10">
        {notOpen ? <>Pendaftaran {label} buka {fmt(opensAt)} · tutup {fmt(closesAt)}</> : <>⏰ Pendaftaran {label} tutup <strong>{days} hari {hours} jam lagi</strong> · {fmt(closesAt)}</>}
      </div>
    )
  }

  return (
    <div className="bg-navy text-white text-sm py-3 px-4 rounded-xl mb-4">
      <strong>{closesAt ? `Pendaftaran ${label} sudah ditutup.` : `Saatnya menyiapkan ${label}.`}</strong>{' '}
      {!closesAt && `Jadwalnya belum diumumkan per ${checkedAt}. Checklist di sini memakai aturan terakhir (Tahap 2 2026), jadi kamu bisa mulai sekarang. `}
      <a href="https://lpdp.kemenkeu.go.id/beasiswa/pendaftaran-beasiswa/" target="_blank" rel="noreferrer" className="underline">Cek situs LPDP</a>
    </div>
  )
}
