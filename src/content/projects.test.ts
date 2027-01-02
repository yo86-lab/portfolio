import { describe, expect, it } from 'vitest'

import {
  findProject,
  nextProject,
  projectNumber,
  projectsByYear,
  projectSchema,
  projects,
  projectsSchema,
} from './projects'

const project = {
  slug: 'my-project',
  title: 'My project',
  kind: 'personal',
  summary: () => 'Summary',
  stack: ['React'],
  status: 'live',
  start: '2026-01',
  end: '2026-03',
  links: { repository: 'https://github.com/jane/my-project' },
  image: {
    src: '/src/assets/projects/my-project.png',
    alt: () => 'Screenshot',
  },
  openGraphImage: '/src/assets/open-graph/my-project.png',
  role: () => 'Solo',
  context: [() => 'Context'],
  features: [
    { icon: 'users', title: () => 'One', description: () => 'First' },
    { icon: 'clock', title: () => 'Two', description: () => 'Second' },
  ],
  choices: [{ name: 'React', reason: () => 'Because' }],
  takeaway: () => 'Takeaway',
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

describe('projectNumber', () => {
  it('numbers a project by its position, on two digits', () => {
    expect(projectNumber('unbusted')).toBe('01')
  })
})

describe('nextProject', () => {
  it('returns the project that follows', () => {
    expect(nextProject('unbusted').slug).toBe(projects[1].slug)
  })

  it('goes back to the first project after the last one', () => {
    expect(nextProject(projects[projects.length - 1].slug).slug).toBe(
      'unbusted',
    )
  })
})

describe('projectsByYear', () => {
  it('groups the projects by the year they started, most recent first', () => {
    const list = [
      ['a', '2026-11'],
      ['b', '2026-03'],
      ['c', '2025-09'],
    ].map(([slug, month]) =>
      projectSchema.parse({ ...withSlug(slug), start: month, end: month }),
    )

    expect(
      projectsByYear(list).map(({ year, projects: group }) => [
        year,
        group.map(({ slug }) => slug),
      ]),
    ).toEqual([
      ['2026', ['a', 'b']],
      ['2025', ['c']],
    ])
  })

  it('groups the site projects by default', () => {
    expect(projectsByYear().flatMap((group) => group.projects)).toEqual(
      projects,
    )
  })
})

describe('projectSchema', () => {
  it('accepts a live project', () => {
    expect(projectSchema.safeParse(project).success).toBe(true)
  })

  it('accepts a project in development without an end date', () => {
    const { end: _end, ...ongoing } = project

    expect(
      projectSchema.safeParse({ ...ongoing, status: 'in-development' }).success,
    ).toBe(true)
  })

  it('rejects a project in development with an end date', () => {
    expect(
      projectSchema.safeParse({ ...project, status: 'in-development' }).success,
    ).toBe(false)
  })

  it('rejects a live project without an end date', () => {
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

  it('rejects projects listed from the oldest', () => {
    expect(
      projectsSchema.safeParse([
        { ...withSlug('a', 'main'), start: '2025-01', end: '2025-01' },
        { ...withSlug('b'), start: '2026-01', end: '2026-01' },
      ]).success,
    ).toBe(false)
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
