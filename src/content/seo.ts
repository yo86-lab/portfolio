import generalImage from '#/assets/open-graph/general.png'
import { projects } from '#/content/projects'
import type { Project } from '#/content/projects'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'
import { withOwner } from '#/utils/page-head'
import type { PageSeo } from '#/utils/page-head'
import type { SitePath } from '#/utils/site-url'

function ownerHeadline() {
  return `${site.owner} · ${m.profile_headline()}`
}

function openGraphImage() {
  return { src: generalImage, alt: ownerHeadline() }
}

export function homeSeo(): PageSeo {
  return {
    path: '/',
    title: ownerHeadline(),
    description: m.seo_home_description(),
    type: 'website',
    image: openGraphImage(),
  }
}

export function projectsSeo(): PageSeo {
  return {
    path: '/projects',
    title: withOwner(m.project_list_title()),
    description: m.seo_projects_description(),
    type: 'website',
    image: openGraphImage(),
  }
}

export function projectSeo({
  slug,
  title,
  summary,
  image,
  openGraphImage: src,
}: Pick<
  Project,
  'slug' | 'title' | 'summary' | 'image' | 'openGraphImage'
>): PageSeo {
  return {
    path: `/projects/${slug}`,
    title: withOwner(title),
    description: summary(),
    type: 'article',
    image: { src, alt: image.alt() },
  }
}

export function aboutSeo(): PageSeo {
  return {
    path: '/about',
    title: withOwner(m.layout_nav_about()),
    description: m.seo_about_description(),
    type: 'website',
    image: openGraphImage(),
  }
}

export function contactSeo(): PageSeo {
  return {
    path: '/contact',
    title: withOwner(m.layout_nav_contact()),
    description: m.seo_contact_description(),
    type: 'website',
    image: openGraphImage(),
  }
}

export function dynamicPagePaths(): Record<string, SitePath[]> {
  return {
    '/projects/$slug': projects.map((project) => projectSeo(project).path),
  }
}
