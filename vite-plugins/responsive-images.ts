import { imagetools } from 'vite-imagetools'
import type { OutputFormat } from 'vite-imagetools'

const variantWidths = [192, 384, 640, 828, 1120]
const quality = '80'

const responsiveFormat: OutputFormat = (args) => (variants) => {
  const [width, height] = (args ?? []).map(Number)

  return {
    width,
    height,
    variants: variants.map(({ src, info }) => ({ src, width: info.width })),
  }
}

export function responsiveImages() {
  return imagetools({
    defaultDirectives: async (url, loadMetadata) => {
      if (!url.searchParams.has('responsive')) return new URLSearchParams()

      const { width, height } = await loadMetadata()

      return new URLSearchParams({
        w: variantWidths.filter((variant) => variant < width).join(';'),
        format: 'webp',
        quality,
        as: `responsive:${width};${height}`,
      })
    },
    extendOutputFormats: (formats) => ({
      ...formats,
      responsive: responsiveFormat,
    }),
  })
}
