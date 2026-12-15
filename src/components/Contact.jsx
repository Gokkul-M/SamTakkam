import { useEffect, useRef, useState } from 'react'
import { profile } from '../profile.js'
import { SectionHead } from './Sections.jsx'
import Icon from '../Icons.jsx'

/* ---------- helpers ---------- */

function downloadVCard() {
  const [first, ...rest] = profile.givenName.split(' ')
  const vcf = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${rest.join(' ')};${first};${profile.initial};;`,
    `FN:${profile.name}`,
    `ORG:${profile.company}`,
    `TITLE:${profile.role}`,
    `TEL;TYPE=CELL:${profile.phoneRaw}`,
    `EMAIL;TYPE=INTERNET:${profile.email}`,
    `URL:${profile.linkedin}`,
    `ADR;TYPE=WORK:;;Thiruvanchery;${profile.city};${profile.region};;${profile.country}`,
    'END:VCARD',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([vcf], { type: 'text/vcard;charset=utf-8' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: 'Sampath-Kumar-SamTakkam.vcf' })
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

// Clipboard API where allowed, hidden-textarea fallback elsewhere (older browsers, embedded frames).
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch { /* fall through */ }
  try {
    const ta = Object.assign(document.createElement('textarea'), { value: text })
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;top:-1000px;opacity:0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE_RE = /^[+\d][\d\s()-]{6,18}$/
const MAX_MSG = 1500

function validate(v) {
  const e = {}
  if (v.name.trim().length < 2) e.name = 'Please enter your name.'
  if (!EMAIL_RE.test(v.email.trim())) e.email = 'Please enter a valid email address.'
  if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) e.phone = 'Please enter a valid phone number.'
  if (v.message.trim().length < 10) e.message = 'Please write a few words (at least 10 characters).'
  else if (v.message.length > MAX_MSG) e.message = `Please keep it under ${MAX_MSG} characters.`
  return e
}

async function sendMessage({ topic, name, email, phone, message }) {
  const res = await fetch(profile.formEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: `New ${topic} enquiry from ${name} via the website`,
      _template: 'table',
      _captcha: 'false',
      _replyto: email, // "Reply" in the inbox goes straight to the visitor
      Name: name,
      email,
      Phone: phone || '—',
      Topic: topic,
      Message: message,
    }),
  })
  let data = {}
  try { data = await res.json() } catch { /* non-JSON reply */ }
  const ok = res.ok && (data.success === true || data.success === 'true')
  if (!ok) throw new Error(data.message || `The server answered ${res.status}.`)
  return data
}

/* ---------- component ---------- */

const topics = ['Mentoring', 'Consulting', 'Growth', 'Something else']
const empty = { name: '', email: '', phone: '', message: '' }

function Field({ name, label, error, as = 'input', value, onChange, onBlur, ...rest }) {
  const Tag = as
  return (
    <label className={`field${error ? ' has-error' : ''}`}>
      <Tag
        name={name}
        id={`f-${name}`}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
        placeholder=" "
        aria-invalid={!!error}
        aria-describedby={error ? `f-${name}-err` : undefined}
        {...rest}
      />
      <span>{label}</span>
      {error && <small className="field__err" id={`f-${name}-err`}>{error}</small>}
    </label>
  )
}

export default function Contact() {
  const [toast, setToast] = useState({ msg: '', error: false })
  const [topic, setTopic] = useState(topics[0])
  const [values, setValues] = useState(empty)
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [serverMsg, setServerMsg] = useState('')
  const timer = useRef()
  const formRef = useRef()

  useEffect(() => () => clearTimeout(timer.current), [])

  const notify = (msg, error = false) => {
    setToast({ msg, error })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast({ msg: '', error: false }), 2600)
  }

  const errors = validate(values)
  const shown = (k) => (touched[k] ? errors[k] : undefined)

  const onChange = (e) => setValues((v) => ({ ...v, [e.target.name]: e.target.value }))
  const onBlur = (e) => setTouched((t) => ({ ...t, [e.target.name]: true }))

  const copy = async (text, label) => {
    const ok = await copyText(text)
    notify(ok ? `${label} copied` : `Couldn’t copy. ${text}`, !ok)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    setTouched({ name: true, email: true, phone: true, message: true })
    if (Object.keys(errors).length) {
      const first = ['name', 'email', 'phone', 'message'].find((k) => errors[k])
      formRef.current?.querySelector(`[name="${first}"]`)?.focus()
      notify('Please check the highlighted fields.', true)
      return
    }
    // Spam trap: real visitors never fill this hidden field.
    if (new FormData(e.currentTarget).get('_honey')) return

    setStatus('sending')
    setServerMsg('')
    try {
      await sendMessage({ topic, ...Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()])) })
      setStatus('sent')
    } catch (err) {
      setServerMsg(err.message || '')
      setStatus('error')
    }
  }

  const reset = () => {
    setValues(empty)
    setTouched({})
    setStatus('idle')
    setServerMsg('')
  }

  const mailtoFallback = `mailto:${profile.email}?subject=${encodeURIComponent(`${topic} enquiry from ${values.name || 'the website'}`)}&body=${encodeURIComponent(
    `${values.message}\n\n${values.name}\n${values.email}${values.phone ? `\n${values.phone}` : ''}`
  )}`

  const channels = [
    { icon: 'phone', label: 'Call', value: profile.phone, href: `tel:${profile.phoneRaw}`, copy: profile.phone, copyLabel: 'Phone number' },
    { icon: 'mail', label: 'Email', value: profile.email, href: `mailto:${profile.email}`, copy: profile.email, copyLabel: 'Email address' },
    { icon: 'linkedin', label: 'LinkedIn', value: profile.linkedinLabel, href: profile.linkedin, ext: true },
    { icon: 'pin', label: 'Visit', value: profile.location, href: profile.mapHref, ext: true },
  ]

  return (
    <section className="section" id="contact">
      <div className="container">
        <div className="contact">
          <div className="contact__info">
            <SectionHead
              no="08"
              label="Contact"
              title={<>Let’s start a <em>conversation</em></>}
              intro="Whether you’re looking for a mentor, a consultant or a partner for growth, I’d be glad to hear what you’re working on."
            />
            <ul className="channels">
              {channels.map((c, i) => (
                <li key={c.label} data-reveal style={{ '--d': `${i * 0.06}s` }}>
                  <a href={c.href} {...(c.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                    <span className="icon-box icon-box--line"><Icon name={c.icon} size={18} /></span>
                    <span>
                      <small>{c.label}</small>
                      <strong>{c.value}</strong>
                    </span>
                  </a>
                  {c.copy ? (
                    <button type="button" className="icon-btn" onClick={() => copy(c.copy, c.copyLabel)} aria-label={`Copy ${c.copyLabel.toLowerCase()}`} title={`Copy ${c.copyLabel.toLowerCase()}`}>
                      <Icon name="copy" size={16} />
                    </button>
                  ) : (
                    <a href={c.href} target="_blank" rel="noopener noreferrer" className="icon-btn icon-btn--ghost" aria-label={`Open ${c.label}`} tabIndex={-1}>
                      <Icon name="arrow" size={16} />
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => { downloadVCard(); notify('Contact card downloaded') }} data-reveal>
              <Icon name="download" size={16} /> Save contact card
            </button>
          </div>

          <div className="form-wrap" data-reveal style={{ '--d': '0.1s' }}>
            {status === 'sent' ? (
              <div className="form form--done" role="status">
                <span className="done__icon"><Icon name="check" size={28} /></span>
                <h3>Message sent</h3>
                <p>
                  Thank you, {values.name.trim().split(' ')[0]}. Your message has reached {profile.givenName}. You’ll hear back at{' '}
                  <strong>{values.email.trim()}</strong> soon.
                </p>
                <button type="button" className="btn btn--ghost btn--sm" onClick={reset}>Send another message</button>
              </div>
            ) : (
              <form className="form" onSubmit={submit} noValidate ref={formRef}>
                <h3>Send an enquiry</h3>
                <p className="form__sub">Your message goes straight to {profile.givenName}’s inbox.</p>

                <fieldset className="chips">
                  <legend>I’m interested in</legend>
                  {topics.map((t) => (
                    <button type="button" key={t} className={t === topic ? 'is-on' : ''} aria-pressed={t === topic} onClick={() => setTopic(t)}>
                      {t}
                    </button>
                  ))}
                </fieldset>

                <div className="form__row">
                  <Field name="name" label="Your name *" autoComplete="name" value={values.name} onChange={onChange} onBlur={onBlur} error={shown('name')} />
                  <Field name="email" type="email" label="Email address *" autoComplete="email" inputMode="email" value={values.email} onChange={onChange} onBlur={onBlur} error={shown('email')} />
                </div>
                <Field name="phone" type="tel" label="Phone (optional)" autoComplete="tel" inputMode="tel" value={values.phone} onChange={onChange} onBlur={onBlur} error={shown('phone')} />
                <Field as="textarea" name="message" rows="5" label="How can I help? *" maxLength={MAX_MSG} value={values.message} onChange={onChange} onBlur={onBlur} error={shown('message')} />
                <div className="form__count" aria-hidden="true">{values.message.length} / {MAX_MSG}</div>

                {/* spam trap: hidden from people, often filled in by bots */}
                <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />

                {status === 'error' && (
                  <div className="form__alert" role="alert">
                    <strong>Your message couldn’t be sent.</strong>{' '}
                    {serverMsg && <span>{serverMsg} </span>}
                    Please try again, or <a href={mailtoFallback}>send it from your email app</a> instead.
                  </div>
                )}

                <button className={`btn btn--block${status === 'sending' ? ' is-loading' : ''}`} type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? (<><span className="spinner" aria-hidden="true" /> Sending…</>) : (<>Send message <Icon name="arrow" size={18} /></>)}
                </button>
                <p className="form__note">Replies come from {profile.givenName} directly to the email you enter.</p>
              </form>
            )}
          </div>
        </div>
      </div>

      <div className={`toast${toast.msg ? ' is-on' : ''}${toast.error ? ' is-error' : ''}`} role="status" aria-live="polite">
        <Icon name={toast.error ? 'plus' : 'check'} size={16} style={toast.error ? { transform: 'rotate(45deg)' } : undefined} /> {toast.msg}
      </div>
    </section>
  )
}
