import { nav, profile } from '../profile.js'
import { useScrolled } from '../hooks.js'
import Icon from '../Icons.jsx'

export function BackToTop() {
  const show = useScrolled(700)
  return (
    <a href="#top" className={`totop${show ? ' is-on' : ''}`} aria-label="Back to top">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="21" className="totop__track" />
        <circle cx="24" cy="24" r="21" className="totop__bar" />
      </svg>
      <Icon name="up" size={18} />
    </a>
  )
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__cta">
          <h2>Ready to take the <em>next step?</em></h2>
          <a href="#contact" className="btn btn--light">Get in touch <Icon name="arrow" size={18} /></a>
        </div>
        <div className="footer__grid">
          <div>
            <img src="/logo-white.png" alt={`${profile.company}: Mentoring, Consulting, Growth`} className="footer__logo" />
          </div>
          <div>
            <h4>Navigate</h4>
            <ul>
              {nav.map(([l, id]) => <li key={id}><a href={`#${id}`}>{l}</a></li>)}
            </ul>
          </div>
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href={`tel:${profile.phoneRaw}`}>{profile.phone}</a></li>
              <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
              <li><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
              <li>{profile.location}</li>
            </ul>
          </div>
        </div>
        <div className="footer__base">
          <p>© {new Date().getFullYear()} {profile.company}. All rights reserved.</p>
          <p>{profile.name} · {profile.role}</p>
        </div>
      </div>
    </footer>
  )
}
