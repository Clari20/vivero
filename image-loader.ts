'use client'

export default function loader({ src, width }: { src: string; width: number }) {
  return `${src}${src.includes('?') ? '&' : '?'}w=${width}`
}
