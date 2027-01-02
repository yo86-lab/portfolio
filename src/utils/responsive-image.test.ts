import { describe, expect, it } from 'vitest'

import portrait from '#/assets/portrait/portrait.webp'
import { projects } from '#/content/projects'

import {
  coverSizes,
  findResponsiveImage,
  imageSrcSet,
} from './responsive-image'

const image = {
  width: 1600,
  height: 800,
  variants: [
    { src: '/small.webp', width: 192 },
    { src: '/large.webp', width: 640 },
  ],
}

describe('findResponsiveImage', () => {
  it('finds the smaller variants of every image of the site', () => {
    const sources = projects.flatMap((project) => [
      project.image.src,
      ...(project.screenshots ?? []).map(({ src }) => src),
    ])

    for (const src of [portrait, ...sources]) {
      const { width, variants } = findResponsiveImage(src) ?? image
      const widths = variants.map((variant) => variant.width)

      expect(findResponsiveImage(src)).toBeDefined()
      expect(widths).toEqual([...widths].sort((a, b) => a - b))
      expect(widths.at(-1)).toBeLessThan(width)
    }
  })

  it('reads the dimensions of the original', () => {
    expect(findResponsiveImage(portrait)).toMatchObject({
      width: 960,
      height: 1200,
    })
  })

  it('returns undefined for an image outside the site', () => {
    expect(findResponsiveImage('/unknown.webp')).toBeUndefined()
  })
})

describe('imageSrcSet', () => {
  it('lists the variants, then the original', () => {
    expect(imageSrcSet('/original.webp', image)).toBe(
      '/small.webp 192w, /large.webp 640w, /original.webp 1600w',
    )
  })
})

describe('coverSizes', () => {
  it('keeps the width of a slot as wide as the image or wider', () => {
    expect(
      coverSizes(image, [
        { minWidth: '40rem', width: '30rem', ratio: 2 },
        { width: '100vw', ratio: 3 },
      ]),
    ).toBe('(min-width: 40rem) 30rem, 100vw')
  })

  it('widens the size of an image cropped on its sides', () => {
    expect(
      coverSizes(image, [{ width: 'calc(100vw - 3rem)', ratio: 4 / 3 }]),
    ).toBe('calc(calc(100vw - 3rem) * 1.500)')
  })
})
