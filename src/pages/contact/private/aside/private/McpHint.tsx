import { Bot } from 'lucide-react'

import { Heading } from '#/components/ui/Heading'
import { Text } from '#/components/ui/Text'
import { mcp } from '#/content/mcp'
import { m } from '#/paraglide/messages'

const tools = { contactTool: 'get_contact', emailTool: 'send_email' }

const markers = { contactTool: '\uE000', emailTool: '\uE001' }

const toolByMarker = new Map(
  Object.entries(markers).map(([name, marker]) => [
    marker,
    tools[name as keyof typeof tools],
  ]),
)

const descriptionParts = () =>
  m
    .contact_ai_description(markers)
    .split(new RegExp(`([${Object.values(markers).join('')}])`))

export function McpHint() {
  return (
    <div className="flex flex-col gap-2.5 rounded-card border-[1.5px] border-dashed border-border p-5 sm:gap-3 sm:p-5.5">
      <Heading.H2
        size="sm"
        className="flex items-center gap-2.5 text-base font-semibold tracking-normal"
      >
        <Bot aria-hidden className="size-4.5 text-accent" />
        {m.contact_ai_title()}
      </Heading.H2>
      <Text tone="muted" className="text-[15px]">
        {descriptionParts().map((part, index) => {
          const tool = toolByMarker.get(part)
          return tool ? (
            <code key={index} className="font-mono text-sm text-foreground">
              {tool}
            </code>
          ) : (
            part
          )
        })}
      </Text>
      <code className="block rounded-control bg-accent/8 px-3 py-2.5 font-mono text-[13px] wrap-anywhere text-foreground">
        {mcp.endpoint}
      </code>
    </div>
  )
}
