import { useEffect, useRef } from 'react'
import { PAGES, type Page } from './navigation'

interface PageLinksProps {
  current: Page
  onChoose?: () => void
}

export function PageLinks({ current, onChoose }: PageLinksProps) {
  return (
    <nav aria-label="Calculators">
      <ul className="page-links">
        {PAGES.map((page) => (
          <li key={page.id}>
            <a
              href={page.hash}
              aria-current={page.id === current.id ? 'page' : undefined}
              onClick={onChoose}
            >
              {page.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

interface MobileMenuProps {
  current: Page
  onClose: () => void
}

/** Lies over the page. The dialog element handles Escape and keeps the focus inside. */
export function MobileMenu({ current, onClose }: MobileMenuProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal()
  }, [])
  // The close event can arrive late, so the app is told right away. Closing the dialog first gives
  // the focus back to the menu button.
  const close = () => {
    ref.current?.close()
    onClose()
  }

  return (
    <dialog
      ref={ref}
      id="menu"
      className="mobile-menu"
      aria-label="Menu"
      onCancel={close}
      onClose={onClose}
      onClick={(event) => {
        // The panel fills the dialog, so a click on the dialog itself is one outside the panel.
        if (event.target === event.currentTarget) close()
      }}
    >
      <div className="mobile-menu-panel">
        <button type="button" className="icon-button" aria-label="Close menu" onClick={close}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        <PageLinks current={current} onChoose={close} />
      </div>
    </dialog>
  )
}
