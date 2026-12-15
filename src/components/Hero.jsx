import { profile } from '../profile.js'
import Icon from '../Icons.jsx'
import { Mark } from '../theme.jsx'

export default function Hero() {
  const words = profile.name.split(' ')
  return (
    <section className="hero" id="top">
      <div className="hero__grid-bg" aria-hidden="true" />
      <svg className="hero__arc" viewBox="0 0 600 900" preserveAspectRatio="none" aria-hidden="true">
        <path d="M600 0 C 260 120, 120 420, 330 900" />
        <path d="M600 60 C 330 180, 210 460, 420 900" />
      </svg>

      <div className="container hero__layout">
        <div className="hero__copy">
          <p className="pill load" style={{ '--d': '0.05s' }}>
            <span className="pill__dot" /> {profile.company} <span className="pill__sep" /> {profile.city}
          </p>

          <h1 className="hero__title">
            {words.map((w, i) => (
              <span className="word" key={i}>
                <span style={{ '--d': `${0.15 + i * 0.1}s` }}>{w}</span>
              </span>
            ))}
          </h1>

          <p className="hero__role load" style={{ '--d': '0.5s' }}>{profile.role}</p>

          <p className="hero__lead load" style={{ '--d': '0.6s' }}>
            Helping people and businesses move forward through thoughtful mentoring,
            practical consulting and lasting growth.
          </p>

          <div className="hero__cta load" style={{ '--d': '0.72s' }}>
            <a href="#contact" className="btn">
              Get in touch <Icon name="arrow" size={18} />
            </a>
            <a href="#services" className="btn btn--ghost">Explore services</a>
          </div>

          <div className="hero__quick load" style={{ '--d': '0.85s' }}>
            <a href={`tel:${profile.phoneRaw}`}><Icon name="phone" size={15} /> {profile.phone}</a>
            <a href={`mailto:${profile.email}`}><Icon name="mail" size={15} /> {profile.email}</a>
          </div>
        </div>

        <div className="hero__visual load" style={{ '--d': '0.3s' }}>
          <div className="orbit" aria-hidden="true">
            <span className="orbit__ring orbit__ring--1" />
            <span className="orbit__ring orbit__ring--2" />
            <span className="orbit__sat" />
          </div>
          <div className="portrait">
            <svg className="portrait__ring" viewBox="0 0 200 200" aria-hidden="true">
              <circle cx="100" cy="100" r="98" />
            </svg>
            <img src="/sampath.png" alt={profile.name} width="600" height="600" />
          </div>
          <div className="tag tag--a">
            <Icon name="pin" size={14} /> {profile.location}
          </div>
          <div className="tag tag--b">
            <Mark width="18" height="17" /> Founder, {profile.company}
          </div>
        </div>
      </div>

      <div className="container hero__strip load" style={{ '--d': '1s' }}>
        {profile.tagline.map((t, i) => (
          <div key={t}><span>0{i + 1}</span>{t}</div>
        ))}
        <a href="#about" className="hero__scroll">
          Scroll <span className="hero__scroll-line" />
        </a>
      </div>
    </section>
  )
}
