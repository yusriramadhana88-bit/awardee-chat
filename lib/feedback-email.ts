// Email permintaan masukan per tier (dipakai monitor cron & kampanye manual)
import { feedbackKey, FEEDBACK_DISCOUNT_CODE, FEEDBACK_DISCOUNT_PCT, PRIVATE_WA } from './feedback-funnel'

import { MEMBER_BASE_URL as BASE } from './auth-links'

export function feedbackEmail(opts: { userId: string; name?: string | null; tier: string; expired?: boolean }) {
  const nm = (opts.name ?? '').split(' ')[0]
  const tier = opts.tier || 'free'
  const url = `${BASE}/feedback?k=${feedbackKey(opts.userId)}&t=${tier}`
  const intro = tier === 'free'
    ? 'Kamu sudah mencoba AWARDEE APP versi gratis. Kami ingin tahu fitur mana yang benar-benar membantu dan mana yang perlu dibenahi.'
    : opts.expired
      ? 'Paketmu sudah berakhir. Sebelum kamu lanjut, kami ingin tahu apa yang membantu dan apa yang membuatmu belum memakainya maksimal.'
      : `Kamu sudah memakai paket ${tier.toUpperCase()}. Kami ingin tahu fitur mana yang paling terasa manfaatnya dan mana yang perlu ditingkatkan.`
  const subject = `${nm ? nm + ', ' : ''}1 menit isi masukan, dapat diskon ${FEEDBACK_DISCOUNT_PCT}% 🎁`
  const html = `<h2 style="color:#0f172a;">Halo${nm ? ' ' + nm : ''} 👋</h2>
<p>${intro}</p>
<p>Isinya cuma <b>klik pilihan ganda (±1 menit)</b>: fitur paling bermanfaat, yang perlu ditingkatkan, dan yang paling tidak kamu butuhkan. Di akhir ada satu kolom kritik & saran.</p>
<div style="background:#FEF6D8;border:2px dashed #F4CC46;border-radius:12px;padding:14px;margin:16px 0;">
<b style="color:#0f172a;">🎁 Hadiah untuk masukan yang jujur:</b> diskon <b>${FEEDBACK_DISCOUNT_PCT}%</b> untuk paket Starter, VIP, atau VVIP (beli baru, perpanjang, atau upgrade). Kode langsung muncul setelah kamu kirim, lengkap dengan ringkasan persiapan beasiswamu.
</div>
<div style="margin:24px 0;"><a href="${url}" style="display:inline-block;background:#F4CC46;color:#0f172a;padding:12px 24px;border-radius:10px;text-decoration:none;font-weight:700;">Isi masukan & ambil diskon</a></div>
<div style="border-top:1px solid #e2e8f0;padding-top:14px;margin-top:8px;font-size:14px;">
<b style="color:#0f172a;">Butuh didampingi langsung?</b> Private Mentorship bareng Dhana: 4x pertemuan privat (fokus bisa kamu pilih: seleksi awal atau interview), konsultasi WhatsApp unlimited selama 2 bulan, dan <b>gratis akses VVIP</b> AWARDEE APP selama mentoring. <b>Tersisa 1 slot untuk tahun ini.</b> <a href="https://wa.me/${PRIVATE_WA}?text=${encodeURIComponent('Halo kak Dhana, saya tertarik Private Mentoring. Apakah slotnya masih ada?')}" style="color:#0f172a;">Tanya via WhatsApp</a>.
</div>`
  return { subject, html, url, code: FEEDBACK_DISCOUNT_CODE }
}
