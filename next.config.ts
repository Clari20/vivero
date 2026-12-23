import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const dirname = path.dirname(fileURLToPath(import.meta.url))

const nextConfig: NextConfig = {
  allowedDevOrigins: ['127.0.0.1', 'localhost'],
  turbopack: { root: path.resolve(dirname) },
  images: { loader: 'custom', loaderFile: './image-loader.ts' },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
