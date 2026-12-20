import { createFileRoute } from '@tanstack/react-router'
import { LocaleSwitcher } from '#/components/LocaleSwitcher'
import { ThemeSwitcher } from '#/components/ThemeSwitcher'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  return (
    <main className="p-8">
      <h1 className="text-4xl font-bold">Portfolio</h1>
      <div className="mt-4 flex gap-2">
        <LocaleSwitcher />
        <ThemeSwitcher />
      </div>
    </main>
  )
}
