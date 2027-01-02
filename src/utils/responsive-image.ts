export interface ResponsiveImage {
  width: number
  height: number
  variants: { src: string; width: number }[]
}

export interface ImageSlot {
  minWidth?: string
  width: string
  ratio: number
}

const originals = import.meta.glob<string>('#/assets/{portrait,projects}/*', {
  eager: true,
  import: 'default',
})

const responsiveImages = import.meta.glob<ResponsiveImage>(
  '#/assets/{portrait,projects}/*',
  { eager: true, import: 'default', query: '?responsive' },
)

const imagesBySrc = new Map(
  Object.entries(originals).map(([path, src]) => [src, responsiveImages[path]]),
)

export function findResponsiveImage(src: string) {
  return imagesBySrc.get(src)
}

export function imageSrcSet(src: string, { width, variants }: ResponsiveImage) {
  return [...variants, { src, width }]
    .map((candidate) => `${candidate.src} ${candidate.width}w`)
    .join(', ')
}

function coveringWidth(slot: ImageSlot, imageRatio: number) {
  const scale = imageRatio / slot.ratio

  return scale > 1 ? `calc(${slot.width} * ${scale.toFixed(3)})` : slot.width
}

export function coverSizes(
  { width, height }: ResponsiveImage,
  slots: ImageSlot[],
) {
  return slots
    .map((slot) => {
      const size = coveringWidth(slot, width / height)
      return slot.minWidth ? `(min-width: ${slot.minWidth}) ${size}` : size
    })
    .join(', ')
}
