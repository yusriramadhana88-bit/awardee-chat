import type { Metadata } from 'next'
import Link from 'next/link'
import PanduanForm from './PanduanForm'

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
  { img: 'intip-kuis', alt: 'Cuplikan halaman kuis 60 detik, sebagian diburamkan', judul: 'Tahu posisimu', teks: 'Kuis 60 detik untuk melihat kamu sudah sampai mana.' },
  { img: 'intip-peta', alt: 'Cuplikan halaman peta beasiswa, sebagian diburamkan', judul: 'Pilih arahmu', teks: 'Peta 8 beasiswa, dengan fokus ke AAS dan LPDP 2027.' },
]

const COCOK = [
  { judul: 'Baru pertama kali mau coba', teks: 'Kamu tertarik beasiswa luar negeri, tapi bingung harus mulai dari mana.' },
  { judul: 'Mahasiswa akhir atau lulusan S1', teks: 'Kamu ingin lanjut S2 atau S3 dan mau tahu beasiswa mana yang pas.' },
  { judul: 'Sudah bekerja dan waktunya terbatas', teks: 'Kamu butuh langkah kecil yang bisa dikerjakan di sela kesibukan.' },
  { judul: 'Masih ragu dengan diri sendiri', teks: 'Kamu merasa belum cukup hebat, atau belum punya skor IELTS.' },
]

// Kutipan asli dari chat mentee, hanya yang sudah lulus. Jangan diubah kata-katanya.
// Mentee Queensland tanpa nama karena di sumbernya identitasnya disamarkan.
const TESTIMONI = [
  { nama: 'Azza Firdaus', lulus: 'Lulus LPDP Tahap 2 2023', kutipan: 'Setelah sebelumnya nyoba LPDP 3 kali gagal di interview, akhirnya ikut program Awardee.id dan alhamdulillah lolos di LPDP tahap 2 2023. Terbantu sekali oleh tim Awardee.id dalam persiapan interviewku.' },
  { nama: 'Ives', lulus: 'Lulus Australia Awards (AAS)', kutipan: 'Alhamdulillah lolos AAS! Makasih banget kak untuk sesi latihan dan udah kasih poin-poin pentingnya, ngebantu banget buat persiapan wawancaranya.' },
  { nama: 'Mentee Awardee.id', lulus: 'Lulus LPDP, University of Queensland', kutipan: 'Terima kasih ya atas ilmunya yg bermanfaat pas sy kursus sm Mas Dhana tahun lalu. Sy berhasil goal di seleksi LPDP pake jurus dan saran dari Mas Dhana tahun lalu.' },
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
            <PanduanForm pdf={PDF} />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/panduan/sampul.jpg" alt="Sampul Panduan Beasiswa Luar Negeri 2027" width={300} height={450} className="hidden md:block w-full mx-auto rounded-2xl shadow-2xl" />
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 py-14">
        <h2 className="text-3xl font-extrabold tracking-tight">Isinya ringan, hasilnya langsung terasa</h2>
        <div className="grid md:grid-cols-2 gap-8 mt-8 max-w-3xl">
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

      <section className="bg-[#EFF4FB]">
        <div className="max-w-5xl mx-auto px-5 py-14">
          <h2 className="text-3xl font-extrabold tracking-tight">Panduan ini cocok untuk kamu yang...</h2>
          <ul className="grid md:grid-cols-2 gap-x-10 gap-y-6 mt-8">
            {COCOK.map((x) => (
              <li key={x.judul} className="flex gap-4">
                <span aria-hidden="true" className="shrink-0 w-8 h-8 rounded-full bg-gold font-bold flex items-center justify-center">✓</span>
                <div>
                  <h3 className="font-bold text-lg leading-snug">{x.judul}</h3>
                  <p className="text-[#33475A] mt-1">{x.teks}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 py-14">
        <h2 className="text-3xl font-extrabold tracking-tight">Kata mentee yang sudah lulus</h2>
        <p className="text-lg text-[#33475A] mt-3 max-w-2xl">Mereka lulus setelah ikut bimbingan Awardee.id. Panduan ini bisa jadi langkah pertamamu.</p>
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          {TESTIMONI.map((x) => (
            <figure key={x.lulus} className="rounded-2xl border border-hairline p-6 flex flex-col">
              <blockquote className="text-[#33475A] leading-relaxed">“{x.kutipan}”</blockquote>
              <figcaption className="mt-auto pt-5">
                <b className="block">{x.nama}</b>
                <span className="text-sm">{x.lulus}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="bg-[#12385C] text-white">
        <div className="max-w-3xl mx-auto px-5 py-14 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight">Kumpulkan empat cap paspormu</h2>
          <p className="text-lg mt-4">Tiga cap ada di panduan. Cap keempat, “Calon Awardee”, kamu dapat di Member Area AWARDEE APP begitu akun gratismu jadi.</p>
          <a href="#ambil" className="inline-block rounded-full bg-gold text-[#12385C] font-bold px-8 py-4 mt-7">Kirim panduannya ke emailku</a>
          <p className="mt-8 text-white/80">Salam Beasiswa, dari Den Dhana</p>
        </div>
      </section>
    </main>
  )
}
