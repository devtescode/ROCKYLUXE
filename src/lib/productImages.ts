/** Normalize API imageURLs (string | string[]) into a string array */
export function toImageArray(
  imageURLs: string | string[] | undefined | null
): string[] {
  if (!imageURLs) return []
  if (Array.isArray(imageURLs)) return imageURLs.filter(Boolean)
  return [imageURLs]
}

export function getPrimaryImage(
  imageURLs: string | string[] | undefined | null
): string {
  return toImageArray(imageURLs)[0] ?? ''
}

type ImagePreset = 'card' | 'modal' | 'thumb'

const PRESET_TRANSFORMS: Record<ImagePreset, string> = {
  // Card images render at ~400px wide; 800px covers retina.
  card: 'f_auto,q_auto:good,c_fill,g_auto,w_800,h_800',
  // Modal main image needs more detail.
  modal: 'f_auto,q_auto:good,c_limit,w_1200,h_1200',
  // Small thumbnails.
  thumb: 'f_auto,q_auto:good,c_fill,g_auto,w_200,h_200',
}

/**
 * Optimize Cloudinary delivery URLs on the fly (works for existing images too).
 * Non-Cloudinary URLs are returned unchanged.
 */
export function optimizeImageUrl(url: string, preset: ImagePreset = 'card'): string {
  if (!url || typeof url !== 'string') return url
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url

  // Avoid double-applying our transforms.
  if (/\/upload\/(f_auto|q_auto|c_|w_|h_)/.test(url)) return url

  const transform = PRESET_TRANSFORMS[preset]
  return url.replace('/upload/', `/upload/${transform}/`)
}

export function preloadImage(url: string): void {
  if (!url || typeof window === 'undefined') return
  const img = new Image()
  img.decoding = 'async'
  img.src = url
}
