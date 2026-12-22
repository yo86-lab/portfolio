import { Check, Copy, Plug } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Key } from 'react-aria-components'

import { Button } from '#/components/ui/Button'
import { Heading } from '#/components/ui/Heading'
import { Tab, TabList, TabPanel, Tabs } from '#/components/ui/Tabs'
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
      <Tabs
        selectedKey={selectedId}
        onSelectionChange={setSelectedId}
        className="rounded-control border border-code-border bg-code font-mono text-sm/[1.7] text-code-foreground"
      >
        <div className="flex items-center justify-between gap-2 border-b border-code-border py-1 pr-1 pl-2">
          <TabList aria-label={m.home_mcp_clients_label()} items={mcp.clients}>
            {(client) => (
              <Tab id={client.id} tone="code">
                {client.name}
              </Tab>
            )}
          </TabList>
          <CopyButton key={selected.id} text={selected.snippet} />
        </div>
        {mcp.clients.map((client) => (
          <TabPanel
            key={client.id}
            id={client.id}
            className="rounded-b-control"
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
          </TabPanel>
        ))}
      </Tabs>
      <Text tone="muted" size="sm">
        {m.home_mcp_note()}
      </Text>
    </section>
  )
}

const resetDelayMs = 2000

interface CopyButtonProps {
  text: string
}

function CopyButton({ text }: CopyButtonProps) {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return undefined

    const timeout = setTimeout(() => setCopied(false), resetDelayMs)
    return () => clearTimeout(timeout)
  }, [copied])

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  const Icon = copied ? Check : Copy

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        onPress={() => void copy()}
        aria-label={
          copied ? m.home_mcp_copied_label() : m.home_mcp_copy_label()
        }
        className="h-9 gap-1.5 px-2.5 font-sans text-xs font-normal text-code-foreground data-hovered:bg-code-foreground/10 data-pressed:bg-code-foreground/15"
      >
        <Icon aria-hidden className="size-3.5" />
        {copied ? m.home_mcp_copied() : m.home_mcp_copy()}
      </Button>
      <span role="status" className="sr-only">
        {copied ? m.home_mcp_copied_label() : ''}
      </span>
    </>
  )
}
