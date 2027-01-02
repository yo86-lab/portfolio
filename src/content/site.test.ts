import { statSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { site, siteSchema } from './site'

describe('site', () => {
  it('holds the owner and their public links', () => {
    expect(site).toEqual({
      owner: 'Yoann Auroy',
      github: 'https://github.com/Yoann-86',
      linkedin: 'https://www.linkedin.com/in/yoann-auroy',
      email: 'yoann.ar.pro@gmail.com',
      resume: '/resume.pdf',
      resumeFileName: 'CV_Auroy_Yoann_2025.pdf',
      resumeSizeKb: 173,
    })
  })

  it('gives the size of the résumé file in kilobytes', () => {
    const { size } = statSync(`public${site.resume}`)

    expect(site.resumeSizeKb).toBe(Math.round(size / 1000))
  })
})

describe('siteSchema', () => {
  const valid = {
    owner: 'Jane Doe',
    github: 'https://github.com/jane',
    linkedin: 'https://www.linkedin.com/in/jane',
    email: 'jane@example.com',
  }

  it('accepts https links and an email address', () => {
    expect(siteSchema.safeParse(valid).success).toBe(true)
  })

  it('rejects a link that is not https', () => {
    expect(
      siteSchema.safeParse({ ...valid, github: 'http://github.com/jane' })
        .success,
    ).toBe(false)
  })

  it('rejects an invalid email address', () => {
    expect(siteSchema.safeParse({ ...valid, email: 'jane' }).success).toBe(
      false,
    )
  })

  it('rejects an empty resume path', () => {
    expect(siteSchema.safeParse({ ...valid, resume: '' }).success).toBe(false)
  })

  it('rejects a resume size that is not a positive integer', () => {
    expect(siteSchema.safeParse({ ...valid, resumeSizeKb: 0 }).success).toBe(
      false,
    )
  })

  it('rejects an empty owner', () => {
    expect(siteSchema.safeParse({ ...valid, owner: '' }).success).toBe(false)
  })
})
