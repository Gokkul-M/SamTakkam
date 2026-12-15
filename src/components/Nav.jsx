import { useState } from 'react'
import { nav, profile } from '../profile.js'
import { useActiveSection, useScrolled } from '../hooks.js'
import { Mark, ThemeToggle } from '../theme.jsx'

const ids = nav.map(([, id]) => id)

export default function Nav() {
  const scrolled = useScrolled()
  const active = useActiveSection(ids)
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className={`nav${scrolled ? ' nav--scrolled' : ''}${open ? ' nav--open' : ''}`}>
      <div className="container nav__inner">
        <a href="#top" className="brand" onClick={close} aria-label={`${profile.company} home`}>
          <Mark width="30" height="29" />
          <span>Sam<b>Takkam</b></span>
        </a>
        <nav className="nav__links" aria-label="Main">
          {nav.map(([label, id]) => (
            <a key={id} href={`#${id}`} onClick={close} className={active === id ? 'is-active' : ''}>
              {label}
            </a>
          ))}
        </nav>
        <ThemeToggle />
        <a href="#contact" className="btn btn--sm nav__cta" onClick={close}>Let’s talk</a>
        <button className="nav__toggle" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
    </header>
  )
}
