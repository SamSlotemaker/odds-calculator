import { useEffect, useReducer, useState } from 'react'
import { formReducer, initialBonusForm, initialForm } from '../domain/form'
import { Calculator } from './Calculator'
import { MobileMenu, PageLinks } from './Menu'
import { useIsDesktop, usePage } from './navigation'

export function App() {
  const page = usePage()
  const isDesktop = useIsDesktop()
  const [sidebarVisible, setSidebarVisible] = useState(true)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  // Both forms live here, so that each keeps its values when you switch pages.
  const [equalForm, dispatchEqual] = useReducer(formReducer, initialForm)
  const [bonusForm, dispatchBonus] = useReducer(formReducer, initialBonusForm)

  useEffect(() => {
    document.title = `${page.label} – Odds calculator`
  }, [page])

  useEffect(() => {
    if (isDesktop) setMobileMenuOpen(false)
  }, [isDesktop])

  const menuShown = isDesktop ? sidebarVisible : mobileMenuOpen

  return (
    <>
      <header className="top-bar">
        <button
          type="button"
          className="icon-button"
          aria-label={menuShown ? 'Hide menu' : 'Show menu'}
          aria-expanded={menuShown}
          aria-controls={menuShown ? 'menu' : undefined}
          onClick={() =>
            isDesktop ? setSidebarVisible(!sidebarVisible) : setMobileMenuOpen(true)
          }
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h16M4 12h16M4 17h16" />
          </svg>
        </button>
        <span className="app-name">Odds calculator</span>
      </header>

      <div className="layout">
        {isDesktop && sidebarVisible && (
          <div id="menu" className="sidebar">
            <PageLinks current={page} />
          </div>
        )}
        {!isDesktop && mobileMenuOpen && (
          <MobileMenu current={page} onClose={() => setMobileMenuOpen(false)} />
        )}

        {page.id === 'bonus-bet' ? (
          <Calculator
            key={page.id}
            title="Bonus bet calculator"
            intro="Enter the odds and the amount of your bonus bet, which is always on side A. The other stakes are calculated so that you keep the same profit whichever side wins."
            form={bonusForm}
            dispatch={dispatchBonus}
          />
        ) : (
          <Calculator
            key={page.id}
            title="Equal-return calculator"
            intro="Enter the odds and a stake for one side. The other stakes are calculated so that every side returns the same."
            form={equalForm}
            dispatch={dispatchEqual}
          />
        )}
      </div>
    </>
  )
}
