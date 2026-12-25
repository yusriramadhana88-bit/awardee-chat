/** @type {import('next').NextConfig} */
const nextConfig = {
  // Link pendek untuk bio sosmed; asal pendaftar tetap tercatat lewat utm_source.
  async redirects() {
    return [
      { source: '/ig', destination: '/panduan?utm_source=ig', permanent: false },
      { source: '/tt', destination: '/panduan?utm_source=tiktok', permanent: false },
    ]
  },
}
module.exports = nextConfig
