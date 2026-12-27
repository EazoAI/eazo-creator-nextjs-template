import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  ...(process.env.EAZO_TEMP_PREVIEW === "1" && !process.env.VERCEL && !process.env.VERCEL_ENV
    ? {
        // next_preview.py checks generated types before it starts the server.
        typescript: { ignoreBuildErrors: true },
        experimental: {
          turbopackFileSystemCacheForBuild: true,
          cpus: 1,
          turbopackMinify: false,
          turbopackSourceMaps: false,
          turbopackInputSourceMaps: false,
          turbopackPluginRuntimeStrategy: "workerThreads" as const,
        },
      }
    : {}),
  images: {
    unoptimized: true,
  },
  // Pull the local `@eazo/sdk` (hard-copied into node_modules by
  // `bun run sdk:sync`) into Next's watch + transpile graph. Without
  // this, changes inside `node_modules/@eazo/sdk/dist/` don't trigger
  // HMR — the `bun run sdk:watch` workflow would still require a manual
  // `next dev` restart on every SDK edit. With this flag, Turbopack
  // re-bundles + the browser refreshes automatically.
  transpilePackages: ["@eazo/sdk"],
  // RFC1918 LAN ranges + localhost for `next dev` HMR over Wi-Fi.
  allowedDevOrigins: [
    "*.e2b.app",
    "localhost",
    "127.0.0.1",
    "192.168.*.*",
    "10.*.*.*",
    "172.16.*.*",
    "172.17.*.*",
    "172.18.*.*",
    "172.19.*.*",
    "172.20.*.*",
    "172.21.*.*",
    "172.22.*.*",
    "172.23.*.*",
    "172.24.*.*",
    "172.25.*.*",
    "172.26.*.*",
    "172.27.*.*",
    "172.28.*.*",
    "172.29.*.*",
    "172.30.*.*",
    "172.31.*.*",
  ],
};

export default nextConfig;
