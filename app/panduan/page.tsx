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

// Nilai per bagian adalah taksiran Awardee.id, patokannya harga template (Rp49.000) dan
// konsultasi 30 menit (Rp200.000). Panduan ini tidak pernah dijual: jangan tulis "harga normal".
const NILAI = [
  { judul: 'Kuis 60 detik', manfaat: 'Kamu tahu sudah sampai mana dan harus mulai dari apa.', nilai: 25000 },
  { judul: '4 mitos beasiswa dan faktanya', manfaat: 'Kamu tidak mundur duluan karena info yang keliru.', nilai: 25000 },
  { judul: 'Peta 8 beasiswa', manfaat: 'Kamu bisa memilih 1 atau 2 yang pas tanpa riset berhari-hari.', nilai: 49000 },
  { judul: 'Ringkasan AAS dan LPDP 2027', manfaat: 'Kamu tahu syarat utama dan apa yang perlu disiapkan lebih awal.', nilai: 49000 },
  { judul: '3 langkah dalam 10 menit', manfaat: 'Kamu langsung punya bahan mentah untuk esaimu.', nilai: 25000 },
  { judul: 'Peta 4 minggu pertama', manfaat: 'Kamu tahu apa yang dikerjakan tiap minggu, satu per satu.', nilai: 25000 },
]
const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`
const TOTAL_NILAI = NILAI.reduce((t, x) => t + x.nilai, 0)

const MASALAH = [
  { masalah: '“Infonya banyak banget, aku malah bingung mulai dari mana.”', solusi: 'Ada peta 4 minggu pertama. Kamu cukup mengerjakan satu langkah tiap minggu.' },
  { masalah: '“Beasiswanya banyak. Yang cocok buat aku yang mana?”', solusi: 'Peta 8 beasiswa membantumu memilih 1 atau 2 yang paling pas.' },
  { masalah: '“IPK dan bahasa Inggrisku biasa saja. Memangnya bisa?”', solusi: 'Kamu bisa cek syarat sebenarnya, termasuk beasiswa yang tidak mewajibkan IELTS.' },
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

// Cerita mentee yang videonya sudah tayang publik di IG/YouTube awardee.id.
const CERITA = [
  { judul: '3 kali gagal LPDP, akhirnya lulus ke Melbourne', teks: 'Awalnya istrinya datang ke webinar Kak Den Dhana untuk mendaftarkan sang suami ke private mentoring. Setelah didampingi, suaminya lulus LPDP.', url: 'https://www.instagram.com/reel/DLKsAmRzdlW/', label: 'Tonton di Instagram' },
  { judul: 'Sekali coba, langsung lulus S3 lewat AAS', teks: 'Motivasinya menyusul suami yang lebih dulu kuliah S3 di Brisbane. Ia diterima pada percobaan pertama.', url: 'https://www.youtube.com/watch?v=m0EcnA8ZSl8', label: 'Tonton di YouTube' },
]

const BEASISWA = [
  { jenjang: 'D3', kampus: 'Politeknik Negeri Jakarta (dikenal Politeknik UI)', beasiswa: 'Beasiswa Supersemar' },
  { jenjang: 'S1', kampus: 'Universitas Diponegoro', beasiswa: 'Beasiswa dari BPK' },
  { jenjang: 'S2', kampus: 'Flinders University, South Australia', beasiswa: 'Australia Awards (AAS), Master of Public Administration' },
]

export default function PanduanPage() {
  return (
    <main className="min-h-screen bg-white text-[#12385C]">
      <section className="bg-gold">
        <div className="max-w-5xl mx-auto px-5 py-10 md:py-16 grid md:grid-cols-[1fr_300px] gap-10 items-center">
          <div>
            <Link href="https://awardee.id" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/panduan/logo.png" alt="Awardee.id" width={297} height={74} className="w-40 md:w-48 h-auto" />
            </Link>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-[1.08] tracking-tight mt-6">Kuliah ke luar negeri, dibayarin beasiswa.</h1>
            <p className="text-lg md:text-xl mt-5 max-w-xl">Panduan gratis 2027 untuk kamu yang baru pertama kali mau coba. Selesai dibaca 10 menit.</p>
            <div id="ambil" className="scroll-mt-4"><PanduanForm pdf={PDF} /></div>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/panduan/sampul.jpg" alt="Sampul Panduan Beasiswa Luar Negeri 2027" width={300} height={450} className="hidden md:block w-full mx-auto rounded-2xl shadow-2xl" />
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-5 pt-14">
        <h2 className="text-3xl font-extrabold tracking-tight">Pengen kuliah ke luar negeri, tapi masih begini?</h2>
        <ul className="mt-6 divide-y divide-hairline border-y border-hairline">
          {MASALAH.map((x) => (
            <li key={x.masalah} className="py-5 grid md:grid-cols-2 gap-x-10 gap-y-2">
              <p className="font-bold text-lg leading-snug">{x.masalah}</p>
              <p className="text-[#33475A]"><b className="text-[#12385C]">Di panduan:</b> {x.solusi}</p>
            </li>
          ))}
        </ul>
        <p className="text-lg mt-6 max-w-2xl">Wajar kalau bingung. Banyak orang berhenti sebelum mulai karena belum punya arah. Panduan ini dibuat untuk memberi arah itu.</p>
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
        <h2 className="text-3xl font-extrabold tracking-tight mt-14">Semua ini kamu dapat, gratis</h2>
        <div className="mt-6 max-w-3xl rounded-2xl border border-hairline overflow-hidden">
          <ul className="divide-y divide-hairline px-5 md:px-7">
            {NILAI.map((x) => (
              <li key={x.judul} className="py-4 flex gap-5 justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg leading-snug">{x.judul}</h3>
                  <p className="text-[#33475A] mt-1">{x.manfaat}</p>
                </div>
                <p className="shrink-0 text-right text-sm text-[#33475A]">Senilai<b className="block text-lg text-[#12385C]">{rupiah(x.nilai)}</b></p>
              </li>
            ))}
          </ul>
          <div className="bg-gold px-5 md:px-7 py-6">
            <p className="flex justify-between gap-5 text-lg"><span>Total nilainya</span><b>{rupiah(TOTAL_NILAI)}</b></p>
            <p className="flex justify-between gap-5 items-baseline mt-1"><b className="text-lg">Untuk kamu</b><b className="text-4xl font-extrabold tracking-tight">GRATIS</b></p>
          </div>
        </div>
        <p className="text-lg mt-6 max-w-2xl">Kenapa gratis? Ini cara Den Dhana berbagi ilmu dari 6 tahun lebih membimbing pejuang beasiswa, supaya makin banyak orang berani mulai.</p>
        <p className="text-sm text-[#33475A] mt-3 max-w-2xl">Nilai di atas adalah taksiran kami, dengan patokan harga template dan konsultasi di Awardee.id. Panduannya sendiri tidak dijual.</p>
        <a href="#ambil" className="inline-block w-full sm:w-auto text-center rounded-full bg-[#12385C] text-white font-bold px-8 py-4 mt-10">Aku mau panduannya, gratis</a>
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

      <section className="max-w-5xl mx-auto px-5 py-14 grid md:grid-cols-[300px_1fr] gap-8 md:gap-12 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/panduan/den-dhana.jpg" alt="Den Dhana, founder Awardee.id" width={640} height={640} loading="lazy" className="w-56 md:w-full aspect-square rounded-full mx-auto" />
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight">Siapa yang memandu kamu?</h2>
          <p className="text-lg mt-4"><b>Den Dhana</b>, founder dan pemilik Awardee.id yang saat ini juga sebagai auditor untuk United Nations Headquarters di New York. Tiga jenjang kuliahnya ia jalani dengan beasiswa.</p>
          <ul className="list-disc pl-5 mt-5 space-y-2 text-[#33475A]">
            <li>Lebih dari 6 tahun membimbing pejuang beasiswa luar negeri.</li>
            <li>Sudah mendampingi banyak mentee sampai lulus, lewat private mentoring maupun kelas grup.</li>
            <li>Sering diundang mengisi webinar beasiswa.</li>
            <li>Berbagi tips beasiswa di Instagram <a href="https://www.instagram.com/awardee.id/" target="_blank" rel="noopener noreferrer" className="underline font-semibold">@awardee.id</a> dan YouTube <a href="https://www.youtube.com/@awardeeid" target="_blank" rel="noopener noreferrer" className="underline font-semibold">@awardeeid</a>.</li>
          </ul>
        </div>
        <ol className="md:col-span-2 grid md:grid-cols-3 gap-4">
          {BEASISWA.map((x) => (
            <li key={x.jenjang} className="flex gap-4 items-center rounded-2xl border border-hairline p-5">
              <span className="shrink-0 w-14 h-14 rounded-full bg-gold font-extrabold text-xl flex items-center justify-center">{x.jenjang}</span>
              <div>
                <h3 className="font-bold text-lg leading-snug">{x.kampus}</h3>
                <p className="text-[#33475A]">{x.beasiswa}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="max-w-5xl mx-auto px-5 pb-14">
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
        <div className="grid md:grid-cols-2 gap-6 mt-6">
          {CERITA.map((x) => (
            <div key={x.url} className="rounded-2xl bg-[#EFF4FB] p-6">
              <h3 className="font-bold text-lg leading-snug">{x.judul}</h3>
              <p className="text-[#33475A] mt-2">{x.teks}</p>
              <a href={x.url} target="_blank" rel="noopener noreferrer" className="inline-block mt-4 font-bold underline">{x.label}</a>
            </div>
          ))}
        </div>
        <p className="text-lg font-semibold mt-8">Ini baru sebagian. Masih banyak mentee lain yang lulus beasiswa dari berbagai sponsor seperti AAS, LPDP, Chevening, dan Fulbright.</p>
      </section>

      <section className="bg-[#12385C] text-white">
        <div className="max-w-3xl mx-auto px-5 py-14 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight">Kamu tidak harus siap hari ini. Cukup mulai.</h2>
          <p className="text-lg mt-4">Bingung mulai dari mana, belum tahu beasiswa yang cocok, atau merasa belum cukup hebat? Semuanya bisa kamu urai satu per satu.</p>
          <p className="text-lg mt-4">Langkah kecilnya: punya panduan ini dulu. Sepuluh menit membaca, lalu kamu tahu posisimu, pilihan beasiswamu, dan apa yang dikerjakan minggu ini.</p>
          <a href="#ambil" className="inline-block rounded-full bg-gold text-[#12385C] font-bold px-8 py-4 mt-7">Kirim panduannya ke emailku</a>
          <p className="mt-8 text-white/80">Salam Beasiswa, dari Den Dhana</p>
        </div>
      </section>
    </main>
  )
}
