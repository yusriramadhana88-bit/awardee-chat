// Konstanta feedback yang aman dipakai di client (tanpa crypto/fs)
export const FEEDBACK_DISCOUNT_CODE = 'MASUKAN20'
export const FEEDBACK_DISCOUNT_PCT = 20
export const PRIVATE_WA = '6281287212755'

export const FEATURES = [
  'Chat AI Den Dhana', 'Scholarship Tracker', 'Learning Modules & kuis', 'Checklist Dokumen',
  'LPDP Center', 'AAS Center', 'Essay Workshop', 'CV Analyzer', 'Kalender Beasiswa',
  'IELTS Tracker', 'Database beasiswa (Study Planner)', 'Achievements & poin',
] as const
export const TARGETS = ['LPDP', 'AAS (Australia Awards)', 'Chevening', 'Fulbright', 'Beasiswa kampus / lainnya', 'Belum tahu'] as const
export const STAGES = ['Baru mulai cari info', 'Menyiapkan dokumen & IELTS', 'Menulis essay', 'Sudah submit, menunggu hasil', 'Persiapan interview'] as const
export const DEADLINES = ['Kurang dari 1 bulan', '1–3 bulan', '3–6 bulan', 'Lebih dari 6 bulan', 'Belum tahu'] as const


export type Offer = {
  kind: 'renew' | 'upgrade' | 'new'; tier: 'starter' | 'vip' | 'vvip'; title: string; reason: string; perks: string[]
  price: string; discounted: string; url: string
}
export type Funnel = { name: string | null; tier: string; expiresLabel: string | null; summary: string[]; needs: string[]; offers: Offer[]; code: string }

