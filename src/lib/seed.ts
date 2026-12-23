import fs from 'fs'
import path from 'path'
import type { Payload } from 'payload'
import type { Product } from '@/payload-types'
import products from './seed-products.json'

// Subí este número cuando se agreguen productos a seed-products.json
export const CATALOG_VERSION = 2

// Agrega los productos nuevos una sola vez, sin tocar los que ya existen
export async function seedProducts(payload: Payload) {
  if ((await payload.kv.get<number>('raiz-catalog')) === CATALOG_VERSION) return
  const existing = await payload.find({
    overrideAccess: true,
    collection: 'products',
    pagination: false,
    depth: 0,
  })
  const slugs = new Set(existing.docs.map((product) => product.slug))
  const missing = products.filter((product) => !slugs.has(product.slug))
  for (const product of missing) {
    const filePath = path.resolve(process.cwd(), `public/images/${product.slug}.webp`)
    if (!fs.existsSync(filePath)) throw new Error(`Falta la imagen ${filePath}`)
    const image = await payload.create({
      overrideAccess: true,
      collection: 'media',
      data: { alt: product.name },
      // Tipo de archivo explícito: no depende de que el servidor lo detecte
      file: {
        name: `${product.slug}.webp`,
        data: fs.readFileSync(filePath),
        mimetype: 'image/webp',
        size: fs.statSync(filePath).size,
      },
      context: { seed: true },
    })
    await payload.create({
      overrideAccess: true,
      collection: 'products',
      data: {
        ...product,
        category: product.category as Product['category'],
        image: image.id,
        available: true,
        stock: 20,
      },
      context: { seed: true },
    })
  }
  await payload.kv.set('raiz-catalog', CATALOG_VERSION)
  payload.logger.info(`Catálogo actualizado: ${missing.length} productos nuevos.`)
}
