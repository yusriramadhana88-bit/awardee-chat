'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { FEATURES, TARGETS, STAGES, DEADLINES, FEEDBACK_DISCOUNT_PCT, PRIVATE_WA, type Funnel } from '@/lib/feedback-constants'

const WA_TEXT = 'Halo Kak Den Dhana, saya tertarik Private Mentoring (4x pertemuan + konsultasi WA 2 bulan). Apakah slotnya masih ada?'

function Chips({ options, value, onChange, max }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void; max?: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o)
        return (
          <button type="button" key={o} onClick={() => {
            if (on) onChange(value.filter((x) => x !== o))
            else if (o === 'Semua terpakai') onChange([o])
            else onChange([...value.filter((x) => x !== 'Semua terpakai'), o].slice(-(max ?? 99)))
          }} className={`px-3 py-2 rounded-full border text-xs sm:text-sm transition-colors ${on ? 'bg-navy text-white border-navy' : 'bg-white border-hairline text-ink hover:border-ink'}`}>{on ? '✓ ' : ''}{o}</button>
        )
      })}
    </div>
  )
}
function Single({ options, value, onChange }: { options: readonly string[]; value: string; onChange: (v: string) => void }) {
  return <Chips options={options} value={value ? [value] : []} onChange={(v) => onChange(v[v.length - 1] ?? '')} max={1} />
}

export default function FeedbackPage() {
  const [rating, setRating] = useState(0)
  const [mostUseful, setMostUseful] = useState<string[]>([])
  const [improve, setImprove] = useState<string[]>([])
  const [least, setLeast] = useState<string[]>([])
  const [target, setTarget] = useState('')
  const [stage, setStage] = useState('')
  const [deadline, setDeadline] = useState('')
  const [critique, setCritique] = useState('')
  const [email, setEmail] = useState('')
  const [loggedIn, setLoggedIn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [funnel, setFunnel] = useState<Funnel | null>(null)
  const [fbId, setFbId] = useState('')
  const [step, setStep] = useState(0) // indeks penawaran; = offers.length -> Private Mentoring
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    createClient().auth.getSession().then(({ data }) => setLoggedIn(!!data.session || !!q.get('k')))
  }, [])

  function track(action: 'take' | 'decline' | 'private', offer?: string) {
    if (fbId) fetch('/api/feedback', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: fbId, action, offer }) }).catch(() => {})
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!rating || !mostUseful.length || !improve.length || !least.length || !stage) { setError('Lengkapi pertanyaan 1–5 dulu ya, supaya kode diskonmu bisa keluar.'); return }
    setLoading(true); setError('')
    try {
      const q = new URLSearchParams(window.location.search)
      const { data } = await createClient().auth.getSession()
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }
      if (data.session?.access_token) headers.Authorization = `Bearer ${data.session.access_token}`
      const r = await fetch('/api/feedback', { method: 'POST', headers, body: JSON.stringify({ rating, most_useful: mostUseful, improve, least_needed: least, target, stage, deadline_window: deadline, critique, email, tier: q.get('t'), k: q.get('k') }) })
      const d = await r.json()
      if (d.ok) { setFunnel(d.funnel); setFbId(d.id); window.scrollTo({ top: 0 }) } else setError(d.error || 'Gagal mengirim, coba lagi.')
    } catch { setError('Koneksi bermasalah. Coba lagi.') }
    setLoading(false)
  }

  const q = 'block text-sm font-semibold text-ink mb-2'
  const card = 'bg-white rounded-2xl border border-hairline p-6 shadow-sm'

  if (funnel) {
    const offer = funnel.offers[step]
    return (
      <div className="min-h-screen bg-off px-4 py-10">
        <div className="w-full max-w-xl mx-auto space-y-5">
          <div className="text-center">
            <div className="text-3xl mb-2">🙏</div>
            <h1 className="text-xl font-bold text-ink">Terima kasih{funnel.name ? `, ${funnel.name}` : ''}! Masukanmu sudah kami terima.</h1>
            <p className="text-sm text-muted mt-1">Sebagai hadiah, kamu dapat kode diskon {FEEDBACK_DISCOUNT_PCT}% pribadi untuk paket apa pun. Kodenya juga kami kirim ke emailmu.</p>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-gold bg-gold/10 p-4 text-center">
            <div className="text-xs text-muted">Kode diskon {FEEDBACK_DISCOUNT_PCT}% pribadimu</div>
            <div className="text-2xl font-bold tracking-widest text-navy my-1">{funnel.code || 'Dikirim via email'}</div>
            <button onClick={() => { navigator.clipboard?.writeText(funnel.code); setCopied(true) }} className="text-xs underline text-navy">{copied ? 'Tersalin ✓' : 'Salin kode'}</button>
            <div className="text-[11px] text-muted mt-1">Kode pribadi: berlaku 1x, khusus akun {funnel.email}. Masukkan di kolom voucher saat checkout dengan email yang sama. Tidak berlaku untuk Private Mentoring.</div>
          </div>

          {step === 0 && (
            <div className={card}>
              <h2 className="font-bold text-ink mb-3">📋 Ringkasan persiapan beasiswamu</h2>
              {funnel.summary.length ? (
                <ul className="space-y-1.5 text-sm text-ink/80 list-disc pl-5">{funnel.summary.map((s, i) => <li key={i} dangerouslySetInnerHTML={{ __html: s }} />)}</ul>
              ) : <p className="text-sm text-muted">Belum banyak data progres di akunmu, jadi ringkasan ini kami susun dari jawabanmu.</p>}
              <h3 className="font-semibold text-ink mt-4 mb-2">Yang paling kamu butuhkan sekarang</h3>
              <ul className="space-y-1.5 text-sm text-ink/80">{funnel.needs.map((n, i) => <li key={i}>✅ {n}</li>)}</ul>
            </div>
          )}

          {offer ? (
            <div className="bg-navy text-white rounded-2xl p-6 shadow-brand">
              <div className="text-xs font-semibold text-gold mb-1">{step === 0 ? 'REKOMENDASI UNTUKMU' : 'PILIHAN LAIN'}</div>
              <h2 className="text-xl font-bold">{offer.title}</h2>
              <p className="text-sm text-white/70 mt-1">{offer.reason}</p>
              <ul className="mt-4 space-y-1.5 text-sm">{offer.perks.map((p) => <li key={p}><span className="text-gold">✓</span> {p}</li>)}</ul>
              <div className="mt-5 flex items-end gap-3">
                <span className="text-white/50 line-through text-sm">{offer.price}</span>
                <span className="text-3xl font-bold text-gold">{offer.discounted}</span>
                <span className="text-xs text-white/60 mb-1">/30 hari dengan kode {funnel.code}</span>
              </div>
              <a href={offer.url} target="_blank" rel="noopener noreferrer" onClick={() => { navigator.clipboard?.writeText(funnel.code); track('take', offer.tier) }}
                className="mt-5 block text-center bg-gold hover:bg-gold-2 text-navy rounded-xl py-3 text-sm font-bold">Ambil diskon {FEEDBACK_DISCOUNT_PCT}% sekarang →</a>
              <p className="text-[11px] text-white/50 mt-2 text-center">Kode otomatis tersalin. Pakai email yang sama dengan akunmu agar akses aktif otomatis.</p>
              <button onClick={() => { track('decline', offer.tier); setStep(step + 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className="mt-3 w-full text-xs text-white/60 underline">Belum dulu, lihat pilihan lain</button>
            </div>
          ) : (
            <PrivateMentoring onWa={() => track('private')} />
          )}

          <div className="text-center"><Link href="/dashboard" className="text-sm text-navy underline">Kembali ke aplikasi</Link></div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-off px-4 py-10">
      <div className="w-full max-w-xl mx-auto">
        <div className="text-center mb-6">
          <Link href="/" className="inline-flex items-center gap-2 mb-5">
            <div className="w-9 h-9 rounded-xl bg-navy flex items-center justify-center text-white font-bold">A</div>
            <span className="font-bold text-ink">Awardee.id</span>
          </Link>
          <h1 className="text-xl font-bold text-ink">Bantu kami menyempurnakan AWARDEE APP</h1>
          <p className="text-sm text-muted mt-1">Cukup klik pilihan, ±1 menit.</p>
          <div className="mt-3 inline-block bg-gold/20 text-navy text-sm font-semibold rounded-full px-4 py-1.5">🎁 Isi dengan jujur, dapat diskon {FEEDBACK_DISCOUNT_PCT}% untuk paket apa pun</div>
        </div>
        <form onSubmit={submit} className={`${card} space-y-6`}>
          <div>
            <label className={q}>1. Seberapa mudah AWARDEE APP kamu pakai?</label>
            <div className="flex gap-2">{[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} dari 5`} className={`flex-1 py-3 rounded-xl border text-lg ${rating >= n ? 'bg-gold border-gold' : 'border-hairline bg-white'}`}>★</button>
            ))}</div>
            <div className="flex justify-between text-xs text-muted mt-1"><span>Sulit</span><span>Sangat mudah</span></div>
          </div>
          <div><label className={q}>2. Fitur apa yang paling bermanfaat buatmu? <span className="font-normal text-muted">(maks. 3)</span></label><Chips options={FEATURES} value={mostUseful} onChange={setMostUseful} max={3} /></div>
          <div><label className={q}>3. Fitur apa yang paling perlu ditingkatkan? <span className="font-normal text-muted">(boleh lebih dari satu)</span></label><Chips options={FEATURES} value={improve} onChange={setImprove} /></div>
          <div><label className={q}>4. Fitur apa yang paling tidak kamu butuhkan?</label><Chips options={[...FEATURES, 'Semua terpakai']} value={least} onChange={setLeast} /></div>
          <div><label className={q}>5. Kamu sedang di tahap mana?</label><Single options={STAGES} value={stage} onChange={setStage} /></div>
          <div><label className={q}>6. Beasiswa yang kamu incar <span className="font-normal text-muted">(opsional)</span></label><Single options={TARGETS} value={target} onChange={setTarget} /></div>
          <div><label className={q}>7. Deadline terdekatmu <span className="font-normal text-muted">(opsional)</span></label><Single options={DEADLINES} value={deadline} onChange={setDeadline} /></div>
          <div>
            <label className={q}>8. Kritik & saran perbaikan <span className="font-normal text-muted">(opsional, tapi sangat kami tunggu)</span></label>
            <textarea className="w-full border border-hairline rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-gold" rows={3} value={critique} onChange={(e) => setCritique(e.target.value)} placeholder="Apa yang bikin kesal, apa yang kurang, fitur apa yang kamu harapkan…" />
          </div>
          {!loggedIn && <div><label className={q}>Email akun AWARDEE APP-mu <span className="font-normal text-muted">(kode diskon terikat ke email ini)</span></label><input type="email" required className="w-full border border-hairline rounded-xl px-4 py-3 text-sm" value={email} onChange={(e) => setEmail(e.target.value)} /></div>}
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={loading} className="w-full bg-navy text-white rounded-xl py-3 text-sm font-semibold disabled:opacity-60">{loading ? 'Mengirim...' : `Kirim & ambil diskon ${FEEDBACK_DISCOUNT_PCT}%`}</button>
        </form>
      </div>
    </div>
  )
}

function PrivateMentoring({ onWa }: { onWa: () => void }) {
  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border-2 border-navy p-6 shadow-sm">
        <div className="inline-block bg-red-50 text-red-700 text-xs font-bold rounded-full px-3 py-1 mb-3">Tersisa 1 slot untuk tahun ini</div>
        <h2 className="text-xl font-bold text-ink">Private Mentorship bareng Kak Den Dhana</h2>
        <p className="text-sm text-ink/80 mt-2">Kalau kamu ingin didampingi langsung sampai hari seleksi, ini jalur paling intensif yang kami punya.</p>
        <ul className="mt-4 space-y-2 text-sm text-ink/80">
          <li>🎯 <b>4x pertemuan privat</b>, materinya bisa kamu custom: lebih banyak di seleksi awal (administrasi & essay) atau di interview.</li>
          <li>💬 <b>Konsultasi chat WhatsApp unlimited selama 2 bulan</b> di sela pertemuan: kelengkapan dokumen, tips & trik, penyusunan essay, dan pendalaman tiap pertemuan.</li>
          <li>👑 <b>Gratis akses VVIP AWARDEE APP</b> otomatis selama masa mentoring: chat AI tanpa batas, Essay Workshop, CV Analyzer, dan semua fitur lain.</li>
        </ul>
        <div className="mt-5 flex items-end gap-2"><span className="text-3xl font-bold text-navy">Rp7.500.000</span><span className="text-xs text-muted mb-1">/ 2 bulan pendampingan</span></div>
        <p className="text-[11px] text-muted mt-1">Kode diskon tidak berlaku untuk Private Mentoring.</p>
        <a href={`https://wa.me/${PRIVATE_WA}?text=${encodeURIComponent(WA_TEXT)}`} target="_blank" rel="noopener noreferrer" onClick={onWa}
          className="mt-5 block text-center bg-[#25D366] text-white rounded-xl py-3 text-sm font-bold">Amankan slot terakhir via WhatsApp →</a>
      </div>

      <div className="bg-white rounded-2xl border border-hairline p-6 shadow-sm space-y-6">
        <h3 className="font-bold text-ink">Cerita mentee private Kak Den Dhana</h3>
        <div>
          <p className="text-sm text-ink/80 mb-3"><b>3x gagal LPDP, akhirnya lolos ke Melbourne.</b> Istrinya datang ke webinar Kak Den Dhana hanya untuk mendaftarkan sang suami ke private mentoring. Setelah didampingi, suaminya lulus LPDP, dan mereka berangkat bersama ke Melbourne karena sang istri juga diterima AAS di University of Melbourne.</p>
          <div className="relative w-full overflow-hidden rounded-xl border border-hairline" style={{ paddingTop: '125%' }}>
            <iframe src="https://www.instagram.com/reel/DLKsAmRzdlW/embed" className="absolute inset-0 w-full h-full" loading="lazy" allowFullScreen title="Testimoni mentee LPDP Melbourne" />
          </div>
        </div>
        <div>
          <p className="text-sm text-ink/80 mb-3"><b>Sekali coba, langsung tembus PhD AAS.</b> Motivasinya menyusul suami yang lebih dulu menempuh PhD di Brisbane. Di periode yang sama Kak Den Dhana juga mendampingi satu mentee S2 untuk AAS, dan keduanya diterima pada percobaan pertama.</p>
          <div className="relative w-full overflow-hidden rounded-xl border border-hairline" style={{ paddingTop: '56.25%' }}>
            <iframe src="https://www.youtube.com/embed/m0EcnA8ZSl8" className="absolute inset-0 w-full h-full" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen title="Testimoni mentee PhD AAS" />
          </div>
        </div>
        <p className="text-sm text-ink/80 bg-slate-50 rounded-xl p-3">Masih banyak testimoni lainnya yang lulus beasiswa dari berbagai sponsor seperti <b>AAS, LPDP, Chevening, Fulbright</b>, dll.</p>
        <a href={`https://wa.me/${PRIVATE_WA}?text=${encodeURIComponent(WA_TEXT)}`} target="_blank" rel="noopener noreferrer" onClick={onWa}
          className="block text-center bg-navy text-white rounded-xl py-3 text-sm font-bold">Tanya slot Private Mentoring</a>
      </div>
    </div>
  )
}
