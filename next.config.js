/** @type {import('next').NextConfig} */
const nextConfig = {
  // Link pendek resmi untuk semua bio: member.awardee.id/Panduan2027 (huruf besar/kecil sama saja).
  // /ig dan /tt sempat dibagikan 25 Des 2026, dibiarkan supaya tidak putus.
  async redirects() {
    return [
      { source: '/Panduan2027', destination: '/panduan', permanent: false },
      { source: '/ig', destination: '/panduan?utm_source=ig', permanent: false },
      { source: '/tt', destination: '/panduan?utm_source=tiktok', permanent: false },
    ]
  },
}
module.exports = nextConfig
