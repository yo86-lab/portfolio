import type { ComponentProps } from 'react'

import {
  coverSizes,
  findResponsiveImage,
  imageSrcSet,
} from '#/utils/responsive-image'
import type { ImageSlot } from '#/utils/responsive-image'

interface CoverImageProps extends Omit<
  ComponentProps<'img'>,
  'sizes' | 'srcSet'
> {
  src: string
  alt: string
  slots: ImageSlot[]
}

export function CoverImage({ src, alt, slots, ...props }: CoverImageProps) {
  const image = findResponsiveImage(src)

  return (
    <img
      {...props}
      alt={alt}
      sizes={image && coverSizes(image, slots)}
      srcSet={image && imageSrcSet(src, image)}
      src={src}
    />
  )
}
