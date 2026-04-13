/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['stellar-sdk']
  }
}

module.exports = nextConfig
