import { Menu, X } from 'lucide-react'
import {
  Dialog,
  DialogTrigger,
  Modal,
  ModalOverlay,
} from 'react-aria-components'

import type { NavItem } from '#/components/layout/private/MainNav'
import { Button } from '#/components/ui/Button'
import { Container } from '#/components/ui/Container'
import { Link } from '#/components/ui/Link'
import { site } from '#/content/site'
import { m } from '#/paraglide/messages'

interface MobileNavProps {
  items: NavItem[]
}

export function MobileNav({ items }: MobileNavProps) {
  if (items.length === 0) {
    return null
  }

  return (
    <DialogTrigger>
      <Button
        variant="secondary"
        size="icon-lg"
        className="md:hidden"
        aria-label={m.layout_menu_open()}
      >
        <Menu aria-hidden />
      </Button>
      <ModalOverlay
        isDismissable
        className="fixed inset-0 z-50 overflow-y-auto bg-foreground/30 data-entering:animate-fade-in motion-reduce:data-entering:animate-none md:hidden"
      >
        <Modal className="border-b border-border bg-surface shadow-lg">
          <Dialog aria-label={m.layout_menu_label()} className="outline-none">
            {({ close }) => (
              <Container className="pb-5">
                <div className="flex items-center justify-between py-4">
                  <span className="font-semibold">{site.owner}</span>
                  <Button
                    variant="secondary"
                    size="icon-lg"
                    aria-label={m.layout_menu_close()}
                    onPress={close}
                  >
                    <X aria-hidden />
                  </Button>
                </div>
                <nav aria-label={m.layout_main_nav_label()}>
                  <ul className="flex flex-col border-t border-border">
                    {items.map((item) => (
                      <li key={item.to} className="border-b border-border">
                        <Link
                          to={item.to}
                          variant="subtle"
                          onPress={close}
                          className="flex min-h-13 items-center text-lg data-current:font-medium"
                        >
                          {item.label()}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              </Container>
            )}
          </Dialog>
        </Modal>
      </ModalOverlay>
    </DialogTrigger>
  )
}
