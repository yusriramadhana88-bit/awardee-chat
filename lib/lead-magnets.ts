import { readFileSync } from 'fs'
import { resolve } from 'path'

// Lead magnet dikirim otomatis ke email user begitu daftar (semua signup baru = tier free,
// upgrade ke tier berbayar terjadi manual belakangan, jadi tidak perlu cek tier di sini).
// Satu dipilih acak dari pool ini per pendaftar baru — lihat pickRandomLeadMagnet().
export type LeadMagnet = {
  id: string
  title: string
  description: string
  fileUrl?: string // aset sudah dihosting eksternal (mis. awardee.id/downloads/...)
  attachmentPath?: string // path relatif ke repo — dilampirkan langsung sebagai attachment email
  attachmentFilename?: string
}

// Sejak 24 Des 2026 hanya satu: Panduan Beasiswa 2027, lead magnet utama semua promosi.
// (Paket LPDP Batch 2 2026 dan PDF interview AAS lama sudah tidak relevan, dikeluarkan dari pool.)
export const LEAD_MAGNETS: LeadMagnet[] = [
  {
    id: 'panduan_beasiswa_2027',
    title: 'Panduan Beasiswa Luar Negeri 2027',
    description: 'Selamat, cap keempatmu “Calon Awardee” sudah ada di dashboard. Belum baca panduannya? Mulai dari sini: 10 menit, ada kuis dan tiga langkah kecil yang bisa kamu kerjakan hari ini.',
    fileUrl: 'https://member.awardee.id/panduan/Panduan-Beasiswa-Luar-Negeri-2027.pdf',
  },
]

export function pickRandomLeadMagnet(): LeadMagnet {
  return LEAD_MAGNETS[Math.floor(Math.random() * LEAD_MAGNETS.length)]
}

export function readLeadMagnetAttachment(leadMagnet: LeadMagnet): Buffer | null {
  if (!leadMagnet.attachmentPath) return null
  try {
    return readFileSync(resolve(process.cwd(), leadMagnet.attachmentPath))
  } catch {
    return null
  }
}
