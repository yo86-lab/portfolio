import { projects } from '#/content/projects'
import type { Project } from '#/content/projects'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'
import { withOwner } from '#/utils/page-head'
import type { PageSeo } from '#/utils/page-head'
import type { SitePath } from '#/utils/site-url'

export function homeSeo(): PageSeo {
  return {
    path: '/',
    title: `${site.owner} · ${m.profile_headline()}`,
    description: m.seo_home_description(),
    type: 'website',
  }
}

export function projectsSeo(): PageSeo {
  return {
    path: '/projects',
    title: withOwner(m.project_list_title()),
    description: m.seo_projects_description(),
    type: 'website',
  }
}

export function projectSeo({
  slug,
  title,
  summary,
}: Pick<Project, 'slug' | 'title' | 'summary'>): PageSeo {
  return {
    path: `/projects/${slug}`,
    title: withOwner(title),
    description: summary(),
    type: 'article',
  }
}

export function aboutSeo(): PageSeo {
  return {
    path: '/about',
    title: withOwner(m.layout_nav_about()),
    description: m.seo_about_description(),
    type: 'website',
  }
}

export function contactSeo(): PageSeo {
  return {
    path: '/contact',
    title: withOwner(m.layout_nav_contact()),
    description: m.seo_contact_description(),
    type: 'website',
  }
}

export function dynamicPagePaths(): Record<string, SitePath[]> {
  return {
    '/projects/$slug': projects.map((project) => projectSeo(project).path),
  }
}
