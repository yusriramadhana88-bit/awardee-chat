import type { Metadata } from 'next'
import Link from 'next/link'

// Lead magnet utama Awardee.id. Sumber PDF: Awardee.id/lead-magnet-2027/build_panduan_pemula.py
const PDF = '/panduan/Panduan-Beasiswa-Luar-Negeri-2027.pdf'

export const metadata: Metadata = {
  metadataBase: new URL('https://member.awardee.id'),
  title: 'Panduan Beasiswa Luar Negeri 2027, Gratis | Awardee.id',
  description: 'Panduan santai 10 menit untuk kamu yang baru pertama kali mau coba beasiswa luar negeri. Ada kuis, peta beasiswa, dan langkah pertama yang bisa kamu kerjakan hari ini.',
  alternates: { canonical: '/panduan' },
  openGraph: {
    title: 'Kuliah ke luar negeri, dibayarin beasiswa',
    description: 'Panduan gratis 2027 untuk pemula, dari Den Dhana.',
    url: '/panduan',
    images: [{ url: '/panduan/sampul.jpg', width: 600, height: 901 }],
  },
}

const ISI = [
  { img: 'kuis', alt: 'Halaman kuis 60 detik', judul: 'Tahu posisimu', teks: 'Kuis 60 detik untuk melihat kamu sudah sampai mana.' },
  { img: 'peta', alt: 'Halaman peta beasiswa', judul: 'Pilih arahmu', teks: 'Peta 8 beasiswa, dengan fokus ke AAS dan LPDP 2027.' },
  { img: 'ai', alt: 'Halaman perkenalan AI DenDhana', judul: 'Punya teman gali diri', teks: 'Kenalan dengan AI DenDhana yang memakai Metode Gali Diri.' },
]

export default function PanduanPage() {
  return (
    <main className="min-h-screen bg-white text-[#12385C]">
      <section className="bg-gold">
        <div className="max-w-5xl mx-auto px-5 py-10 md:py-16 grid md:grid-cols-[1fr_300px] gap-10 items-center">
          <div>
            <Link href="https://awardee.id" className="font-bold">awardee.id</Link>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.08] tracking-tight mt-6">Kuliah ke luar negeri, dibayarin beasiswa.</h1>
            <p className="text-lg md:text-xl mt-5 max-w-xl">Panduan gratis 2027 untuk kamu yang baru pertama kali mau coba. Selesai dibaca 10 menit.</p>
            <div className="flex flex-wrap gap-3 mt-7">
              <a href={PDF} className="rounded-full bg-[#12385C] text-white font-bold px-7 py-4">Baca panduannya, gratis</a>
              <Link href="/register" className="rounded-full border-2 border-[#12385C] font-bold px-7 py-4">Buat akun gratis</Link>
            </div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/panduan/sampul.jpg" alt="Sampul Panduan Beasiswa Luar Negeri 2027" width={300} height={450} className="w-52 md:w-full mx-auto rounded-2xl shadow-2xl" />
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 py-14">
        <h2 className="text-3xl font-extrabold tracking-tight">Isinya ringan, hasilnya langsung terasa</h2>
        <div className="grid md:grid-cols-3 gap-8 mt-8">
          {ISI.map((x) => (
            <div key={x.img}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/panduan/${x.img}.jpg`} alt={x.alt} width={600} height={901} loading="lazy" className="w-full rounded-2xl border border-hairline" />
              <h3 className="font-bold text-xl mt-4">{x.judul}</h3>
              <p className="text-[#33475A] mt-1">{x.teks}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#12385C] text-white">
        <div className="max-w-3xl mx-auto px-5 py-14 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight">Kumpulkan empat cap paspormu</h2>
          <p className="text-lg mt-4">Tiga cap ada di panduan. Cap keempat, “Calon Awardee”, kamu dapat di Member Area AWARDEE APP begitu akun gratismu jadi.</p>
          <a href={PDF} className="inline-block rounded-full bg-gold text-[#12385C] font-bold px-8 py-4 mt-7">Mulai dari cap pertama</a>
          <p className="mt-8 text-white/80">Salam Beasiswa, dari Den Dhana</p>
        </div>
      </section>
    </main>
  )
}
