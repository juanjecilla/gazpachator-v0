/** @type {import('next').NextConfig} */
const basePath = process.env.NODE_ENV === "production" ? "/gazpachator-v0" : ""

const nextConfig = {
  output: "export",
  basePath,
  // Exposed to client code (e.g. the PWA service-worker registration) so it can
  // build basePath-aware URLs for the SW script and its scope.
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    unoptimized: true,
  },
}

export default nextConfig
