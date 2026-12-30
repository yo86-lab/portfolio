import { z } from 'zod'

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'

import { findProject, projects, projectSchema } from '#/content/projects'
import type { Project } from '#/content/projects'
import { english } from '#/integrations/mcp/english'
import {
  jsonResult,
  readOnly,
  registerTool,
} from '#/integrations/mcp/register-tool'
import { text } from '#/utils/fields'
import { serverUrl } from '#/utils/site-url.server'

const { shape } = projectSchema

const listProjectsInput = z.strictObject({
  kind: shape.kind.optional().describe('Keep only the projects of this kind'),
  status: shape.status
    .optional()
    .describe('Keep only the projects with this status'),
  technology: z
    .string()
    .trim()
    .min(1)
    .max(40)
    .optional()
    .describe(
      'Keep only the projects whose stack includes this technology, case-insensitive, e.g. "React" or "Go"',
    ),
})

const projectSummary = z.strictObject({
  slug: shape.slug,
  title: shape.title,
  kind: shape.kind,
  status: shape.status,
  start: shape.start,
  end: shape.end,
  summary: text,
  role: text,
  stack: shape.stack,
  featured: shape.featured,
  url: z.url(),
  links: shape.links,
})

const listProjectsOutput = z.strictObject({
  total: z.number().int().min(0),
  projects: z.array(projectSummary),
  technologies: z
    .array(text)
    .optional()
    .describe('Every technology of the projects, given when none matches'),
})

const getProjectInput = z.strictObject({
  slug: z
    .enum(projects.map((project) => project.slug))
    .describe('Slug of the project, as returned by list_projects'),
})

const getProjectOutput = projectSummary.extend({
  context: z.array(text),
  features: z.array(z.strictObject({ title: text, description: text })),
  choices: z.array(z.strictObject({ name: text, reason: text })),
  takeaway: text,
  next: z.array(text).optional(),
  screenshots: z.array(z.strictObject({ url: z.url(), caption: text })),
})

function summarize(project: Project): z.infer<typeof projectSummary> {
  return {
    slug: project.slug,
    title: project.title,
    kind: project.kind,
    status: project.status,
    start: project.start,
    end: project.end,
    summary: english(project.summary),
    role: english(project.role),
    stack: project.stack,
    featured: project.featured,
    url: serverUrl(`/projects/${project.slug}`),
    links: project.links,
  }
}

function usesTechnology({ stack }: Project, technology: string) {
  return stack.some((name) => name.toLowerCase() === technology.toLowerCase())
}

function allTechnologies() {
  return [...new Set(projects.flatMap(({ stack }) => stack))].sort()
}

function assetUrl(src: string) {
  return serverUrl(`/${src.replace(/^\//, '')}`)
}

export function listProjects({
  kind,
  status,
  technology,
}: z.infer<typeof listProjectsInput>): z.infer<typeof listProjectsOutput> {
  const matches = projects.filter(
    (project) =>
      (kind === undefined || project.kind === kind) &&
      (status === undefined || project.status === status) &&
      (technology === undefined || usesTechnology(project, technology)),
  )

  return {
    total: matches.length,
    projects: matches.map(summarize),
    ...(matches.length === 0 && { technologies: allTechnologies() }),
  }
}

export function getProject(slug: string): z.infer<typeof getProjectOutput> {
  const project = findProject(slug)
  if (!project) throw new Error(`Unknown project: ${slug}`)

  return {
    ...summarize(project),
    context: project.context.map(english),
    features: project.features.map(({ title, description }) => ({
      title: english(title),
      description: english(description),
    })),
    choices: project.choices.map(({ name, reason }) => ({
      name,
      reason: english(reason),
    })),
    takeaway: english(project.takeaway),
    next: project.next?.map(english),
    screenshots: (project.screenshots ?? []).map(({ src, caption }) => ({
      url: assetUrl(src),
      caption: english(caption),
    })),
  }
}

export function registerProjectTools(server: McpServer) {
  registerTool(server, {
    name: 'list_projects',
    title: 'Projects',
    description:
      'Lists the projects of Yoann Auroy, most recent first: one-line summary, role, stack, status, dates and links. Use it when the user asks what he has built or whether he has worked with a technology; filter by kind, status or technology if needed. Then call get_project with a slug for the full case study.',
    annotations: readOnly,
    inputSchema: listProjectsInput,
    outputSchema: listProjectsOutput,
    handler: (filters) => jsonResult(listProjects(filters)),
  })

  registerTool(server, {
    name: 'get_project',
    title: 'Project',
    description:
      'Returns the full case study of one project of Yoann Auroy: context, key features, technical choices with the reason for each, what he learned, what comes next and screenshots. Use it when the user wants details about a project; call list_projects first to find its slug.',
    annotations: readOnly,
    inputSchema: getProjectInput,
    outputSchema: getProjectOutput,
    spanAttributes: ({ slug }) => ({ 'project.slug': slug }),
    handler: ({ slug }) => jsonResult(getProject(slug)),
  })
}
