// Konfigurasi 3 chatbot Awardee.id — dipakai oleh ChatUI, halaman chat, dashboard, dan demo page.
// Client-safe (tidak ada fs/server-only import di sini).

export type BotId = 'cs' | 'aas' | 'lpdp'

export type BotConfig = {
  id: BotId
  path: string
  navLabel: string
  navIcon: string
  title: string
  subtitle: string
  welcome: string
  guestAllowed: boolean
}

export const BOTS: Record<BotId, BotConfig> = {
  cs: {
    id: 'cs',
    path: '/chat',
    navLabel: 'Tanya Produk & Layanan',
    navIcon: '💬',
    title: 'AI DenDhana',
    subtitle: 'Customer Service · Online 24/7',
    welcome:
      'Hei! 👋 Aku AI DenDhana dari Awardee.id. Lagi butuh info soal apa nih — Konsultasi Beasiswa, Persiapan Dokumen, Private Mentoring, Penerjemah Tersumpah, atau produk digital kami? Cerita aja, nanti aku arahkan ke yang paling pas buat kamu. Gratis buat coba — dan kalau cocok, boleh juga daftar member gratis biar pengalamannya lebih lengkap 😊',
    guestAllowed: true,
  },
  aas: {
    id: 'aas',
    path: '/chat/aas',
    navLabel: 'Chat AAS · AI DenDhana',
    navIcon: '🇦🇺',
    title: 'AI DenDhana — AAS',
    subtitle: 'Konsultan Persiapan Australia Awards',
    welcome:
      'Hei! Aku AI DenDhana 👋 Aku dibekali pengalaman Kak Den Dhana, awardee AAS ke Australia yang sudah lebih dari 6 tahun membimbing pejuang beasiswa. Kamu lagi di tahap apa — masih riset, nyusun essay, atau udah masuk interview? Cerita ke aku, biar kita GALI DIRI kamu bareng-bareng.',
    guestAllowed: false,
  },
  lpdp: {
    id: 'lpdp',
    path: '/chat/lpdp',
    navLabel: 'Chat LPDP · AI DenDhana',
    navIcon: '🇮🇩',
    title: 'AI DenDhana — LPDP',
    subtitle: 'Konsultan Persiapan LPDP',
    welcome:
      'Hei! Aku AI DenDhana 👋 Aku bisa bantu kamu menyiapkan LPDP 2027, dari seleksi administrasi sampai wawancara. Kamu lagi di tahap apa — nyiapin dokumen, nulis Profil Diri, atau udah masuk substansi/wawancara? Cerita ke aku, biar aku bantu strateginya. Atau langsung upload dokumen/esai kamu di menu LPDP Center di dashboard buat dapat verdict & skor detail.',
    guestAllowed: false,
  },
}

export const BOT_LIST: BotConfig[] = [BOTS.cs, BOTS.aas, BOTS.lpdp]
