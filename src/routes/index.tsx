import { createFileRoute } from '@tanstack/react-router'
import { SettingsMenu } from '#/components/settings/SettingsMenu'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main className="p-8">
      <div className="flex items-start justify-between">
        <h1 className="text-4xl font-bold">Portfolio</h1>
        <SettingsMenu />
      </div>
    </main>
  )
}
