import { Plug } from 'lucide-react'
import { useState } from 'react'
import type { Key } from 'react-aria-components'

import { CopyButton } from '#/components/shared/CopyButton'
import { Heading } from '#/components/ui/Heading'
import { Tab } from '#/components/ui/Tabs'
import { Text } from '#/components/ui/Text'
import { mcp } from '#/content/mcp'
import { m } from '#/paraglide/messages'

export function McpCard() {
  const [selectedId, setSelectedId] = useState<Key>(mcp.clients[0].id)
  const selected =
    mcp.clients.find((client) => client.id === selectedId) ?? mcp.clients[0]

  return (
    <section
      aria-labelledby="mcp-title"
      className="flex min-w-0 flex-[1_1_25rem] flex-col gap-4 rounded-card border border-border bg-surface p-6 shadow-[0_24px_48px_-24px] shadow-foreground/20"
    >
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="inline-flex size-9 flex-none items-center justify-center rounded-control bg-accent/12 text-accent"
        >
          <Plug className="size-4.5" />
        </span>
        <Heading.H2 id="mcp-title" size="sm" className="leading-snug">
          {m.home_mcp_title()}
        </Heading.H2>
      </div>
      <Text tone="muted" className="text-[15px]">
        {m.home_mcp_description_lead()}{' '}
        <code className="font-mono text-sm text-foreground">/mcp</code>.{' '}
        {m.home_mcp_description_end()}
      </Text>
      <Tab.Root
        selectedKey={selectedId}
        onSelectionChange={setSelectedId}
        className="rounded-control border border-code-border bg-code font-mono text-sm/[1.7] text-code-foreground"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-2 border-b border-code-border py-1 pr-1 pl-2">
          <Tab.List aria-label={m.home_mcp_clients_label()} items={mcp.clients}>
            {(client) => (
              <Tab.Item id={client.id} tone="code">
                {client.name}
              </Tab.Item>
            )}
          </Tab.List>
          <CopyButton
            key={selected.id}
            text={selected.snippet}
            labels={{
              copy: m.home_mcp_copy(),
              copied: m.home_mcp_copied(),
              copyLabel: m.home_mcp_copy_label(),
              copiedLabel: m.home_mcp_copied_label(),
            }}
            className="ml-auto h-9 gap-1.5 px-2.5 font-sans text-xs font-normal text-code-foreground outline-code-prompt data-hovered:bg-code-foreground/10 data-pressed:bg-code-foreground/15"
            iconClassName="size-3.5"
          />
        </div>
        {mcp.clients.map((client) => (
          <Tab.Panel
            key={client.id}
            id={client.id}
            className="rounded-b-control outline-code-prompt data-focus-visible:-outline-offset-2"
          >
            <pre className="m-0 p-3.5 font-mono text-[13px] wrap-anywhere whitespace-pre-wrap">
              <code>
                {client.file ? (
                  <span className="text-code-muted-foreground">
                    {client.file}
                    {'\n'}
                  </span>
                ) : (
                  <span aria-hidden className="text-code-prompt">
                    ${' '}
                  </span>
                )}
                {client.snippet}
              </code>
            </pre>
          </Tab.Panel>
        ))}
      </Tab.Root>
      <Text tone="muted" size="sm">
        {m.home_mcp_note()}
      </Text>
    </section>
  )
}
