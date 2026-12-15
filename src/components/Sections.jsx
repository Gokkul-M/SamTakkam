import { useState } from 'react'
import { profile, facts, statement, services, audiences, formats, steps, principles, faqs } from '../profile.js'
import { spotlight } from '../hooks.js'
import Icon from '../Icons.jsx'
import { Mark } from '../theme.jsx'

export function SectionHead({ no, label, title, intro, center }) {
  return (
    <div className={`shead${center ? ' shead--center' : ''}`}>
      <p className="kicker" data-reveal>
        <span className="kicker__no">{no}</span> {label}
      </p>
      <h2 className="h2" data-reveal style={{ '--d': '0.08s' }}>{title}</h2>
      {intro && <p className="lead" data-reveal style={{ '--d': '0.16s' }}>{intro}</p>}
    </div>
  )
}

export function Marquee() {
  const row = [...profile.tagline, ...profile.tagline, ...profile.tagline]
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[...row, ...row].map((t, i) => (
          <span key={i} className={i % 2 ? 'is-outline' : ''}>
            {t}<i>✦</i>
          </span>
        ))}
      </div>
    </div>
  )
}

export function About() {
  const words = statement.split(' ')
  return (
    <section className="section" id="about">
      <div className="container">
        <SectionHead no="01" label="About" title={<>The person behind <em>SamTakkam</em></>} />

        <p className="scrub" data-scrub="0.9,0.5" style={{ '--n': words.length }}>
          {words.map((w, i) => (
            <span key={i} style={{ '--i': i }}>{w} </span>
          ))}
        </p>

        <div className="about">
          <div className="about__text">
            <p data-reveal>
              I’m {profile.name}, Founder &amp; Managing Director of {profile.company}. I work with
              individuals, founders and teams who want clarity on where they are headed and a
              practical plan to get there.
            </p>
            <p data-reveal style={{ '--d': '0.1s' }}>
              The {profile.company} mark shows one climber reaching back to lift another, and that is
              the heart of how I work. Growth happens faster with someone beside you: someone who
              listens, asks the right questions and stays with you until the results show.
            </p>
            <a href="#approach" className="link" data-reveal style={{ '--d': '0.2s' }}>
              See how I work <Icon name="arrow" size={16} />
            </a>
          </div>

          <dl className="facts" data-reveal style={{ '--d': '0.1s' }}>
            <div className="facts__head">
              <Mark width="40" height="39" />
              <span>At a glance</span>
            </div>
            {facts.map(([k, v]) => (
              <div className="facts__row" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

const serviceIcons = ['user', 'chart', 'rocket']

export function Services() {
  return (
    <section className="section section--soft" id="services">
      <div className="container">
        <SectionHead
          no="02"
          label="Services"
          title={<>Three ways I help you <em>grow</em></>}
          intro="Each service stands on its own, and they work best together: guidance for the person, structure for the business, momentum for both."
        />
        <div className="cards">
          {services.map((s, i) => (
            <article className="card" key={s.no} onMouseMove={spotlight} data-reveal style={{ '--d': `${i * 0.1}s` }}>
              <div className="card__top">
                <span className="icon-box"><Icon name={serviceIcons[i]} size={22} /></span>
                <span className="card__no">{s.no}</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <ul className="checks">
                {s.points.map((p) => (
                  <li key={p}><Icon name="check" size={16} /> {p}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

const audienceIcons = ['sparkle', 'user', 'chart', 'team']

export function Audience() {
  return (
    <section className="section">
      <div className="container split">
        <SectionHead
          no="03"
          label="Who I work with"
          title={<>For people ready to take the <em>next step</em></>}
          intro="If you have ambition and want a trusted guide to help turn it into progress, we will work well together."
        />
        <ul className="audience">
          {audiences.map((a, i) => (
            <li key={a.title} data-reveal style={{ '--d': `${i * 0.08}s` }}>
              <span className="icon-box icon-box--line"><Icon name={audienceIcons[i]} size={20} /></span>
              <div>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </div>
              <Icon name="arrow" size={18} className="audience__arrow" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Formats() {
  const [idx, setIdx] = useState(0)
  const f = formats[idx]
  return (
    <section className="section section--soft">
      <div className="container">
        <SectionHead no="04" label="Ways to work together" title={<>Choose the format that <em>fits you</em></>} center />
        <div className="tabs" data-reveal>
          <div className="tabs__list" role="tablist" style={{ '--n': formats.length, '--i': idx }}>
            <span className="tabs__indicator" aria-hidden="true" />
            {formats.map((t, i) => (
              <button key={t.key} role="tab" aria-selected={i === idx} className={i === idx ? 'is-active' : ''} onClick={() => setIdx(i)}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="tabs__panel" role="tabpanel" key={f.key}>
            <div>
              <span className="tabs__count">0{idx + 1} / 0{formats.length}</span>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
              <a href="#contact" className="btn btn--sm">Ask about this <Icon name="arrow" size={16} /></a>
            </div>
            <ul className="checks checks--panel">
              {f.items.map((it, i) => (
                <li key={it} style={{ '--d': `${0.05 + i * 0.07}s` }}><Icon name="check" size={16} /> {it}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Approach() {
  return (
    <section className="section" id="approach">
      <div className="container approach">
        <div className="approach__intro">
          <SectionHead
            no="05"
            label="Approach"
            title={<>A clear path, <em>walked together</em></>}
            intro="Every engagement follows a simple four-step rhythm that keeps the work focused and the progress visible."
          />
        </div>
        <ol className="timeline" data-scrub="0.7,0.55">
          <span className="timeline__line" aria-hidden="true" />
          {steps.map((s, i) => (
            <li key={s.title} data-reveal>
              <span className="timeline__dot">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Principles() {
  return (
    <section className="section section--tight">
      <div className="container">
        <SectionHead no="06" label="Principles" title={<>What you can <em>count on</em></>} />
        <div className="principles">
          {principles.map((p, i) => (
            <div className="principle" key={p.title} data-reveal style={{ '--d': `${i * 0.08}s` }}>
              <span className="principle__no">0{i + 1}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Quote() {
  return (
    <section className="quote">
      <div className="container quote__inner">
        <Mark className="quote__mark" data-reveal width="64" height="62" />
        <blockquote data-reveal style={{ '--d': '0.1s' }}>
          “Growth is a climb. It is easier, and faster, when someone <em>reaches back</em> to help.”
        </blockquote>
        <p data-reveal style={{ '--d': '0.2s' }}>
          <span className="quote__line" /> {profile.name}, {profile.company}
        </p>
      </div>
    </section>
  )
}

export function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="section section--soft" id="faq">
      <div className="container split">
        <SectionHead
          no="07"
          label="FAQ"
          title={<>Questions, <em>answered</em></>}
          intro="Can’t find what you’re looking for? Reach out directly. I’m happy to help."
        />
        <div className="faq">
          {faqs.map((f, i) => (
            <div className={`faq__item${open === i ? ' is-open' : ''}`} key={f.q} data-reveal style={{ '--d': `${i * 0.06}s` }}>
              <button className="faq__q" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                <span>{f.q}</span>
                <span className="faq__icon"><Icon name="plus" size={18} /></span>
              </button>
              <div className="faq__a">
                <div><p>{f.a}</p></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
