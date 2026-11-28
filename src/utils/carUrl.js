/**
 * Converts a string to a clean URL slug.
 */
export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Builds a professional SEO-friendly car details URL: /viatura/7-toyota-hilux-2022
 */
export function getCarPath(car) {
  if (!car || !car.id) return '/cars'
  const base = car.title || `${car.make || ''} ${car.model || ''} ${car.year || ''}`
  const slug = slugify(base)
  return slug ? `/viatura/${car.id}-${slug}` : `/viatura/${car.id}`
}

/**
 * Extracts the numeric/string ID from a slug param like "7-toyota-hilux-2022" or "7".
 */
export function extractCarId(param) {
  const raw = String(param || '').trim()
  const match = raw.match(/^(\d+)/)
  return match ? match[1] : raw
}
