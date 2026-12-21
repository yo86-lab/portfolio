import { describe, expect, it } from 'vitest'

import {
  findProject,
  projectSchema,
  projects,
  projectsSchema,
} from './projects'

const project = {
  slug: 'my-project',
  title: 'My project',
  summary: () => 'Summary',
  stack: ['React'],
  status: 'completed',
  start: '2026-01',
  end: '2026-03',
  links: { repository: 'https://github.com/jane/my-project' },
  image: {
    src: '/src/assets/projects/my-project.png',
    alt: () => 'Screenshot',
  },
}

function withSlug(slug: string, featured?: 'main' | 'secondary') {
  return { ...project, slug, featured }
}

describe('projects', () => {
  it('resolves every capture to an image URL', () => {
    for (const { image } of projects) {
      expect(image.src).toMatch(/^(?:data:image\/|\/)/)
    }
  })
})

describe('findProject', () => {
  it('finds a project by its slug', () => {
    expect(findProject('unbusted')?.title).toBe('Unbusted')
  })

  it('returns undefined for an unknown slug', () => {
    expect(findProject('nowhere')).toBeUndefined()
  })
})

describe('projectSchema', () => {
  it('accepts a completed project', () => {
    expect(projectSchema.safeParse(project).success).toBe(true)
  })

  it('accepts a project in progress without an end date', () => {
    const { end: _end, ...ongoing } = project

    expect(
      projectSchema.safeParse({ ...ongoing, status: 'in-progress' }).success,
    ).toBe(true)
  })

  it('rejects a project in progress with an end date', () => {
    expect(
      projectSchema.safeParse({ ...project, status: 'in-progress' }).success,
    ).toBe(false)
  })

  it('rejects a completed project without an end date', () => {
    const { end: _end, ...open } = project

    expect(projectSchema.safeParse(open).success).toBe(false)
  })

  it('rejects a project that ends before it starts', () => {
    expect(
      projectSchema.safeParse({ ...project, end: '2025-12' }).success,
    ).toBe(false)
  })
})

describe('projectsSchema', () => {
  it('accepts one main and two secondary featured projects', () => {
    expect(
      projectsSchema.safeParse([
        withSlug('a', 'main'),
        withSlug('b', 'secondary'),
        withSlug('c', 'secondary'),
        withSlug('d'),
      ]).success,
    ).toBe(true)
  })

  it('rejects two projects with the same slug', () => {
    expect(
      projectsSchema.safeParse([withSlug('a', 'main'), withSlug('a')]).success,
    ).toBe(false)
  })

  it('rejects a list without a main featured project', () => {
    expect(projectsSchema.safeParse([withSlug('a', 'secondary')]).success).toBe(
      false,
    )
  })

  it('rejects two main featured projects', () => {
    expect(
      projectsSchema.safeParse([withSlug('a', 'main'), withSlug('b', 'main')])
        .success,
    ).toBe(false)
  })

  it('rejects more than two secondary featured projects', () => {
    expect(
      projectsSchema.safeParse([
        withSlug('a', 'main'),
        withSlug('b', 'secondary'),
        withSlug('c', 'secondary'),
        withSlug('d', 'secondary'),
      ]).success,
    ).toBe(false)
  })
})
