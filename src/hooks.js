import { useEffect, useState } from 'react'

// Fades elements with [data-reveal] in once they enter the viewport.
export function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute('data-shown', '')
            io.unobserve(e.target)
          }
        }),
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    )
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
}

// Element progress through the viewport: 0 when its top reaches `start`, 1 when its bottom reaches `end`.
function progressOf(el, start, end) {
  const r = el.getBoundingClientRect()
  const vh = window.innerHeight
  const p = (vh * start - r.top) / (r.height + vh * (start - end))
  return Math.min(1, Math.max(0, p))
}

// Writes scroll-driven values into CSS variables, at most once per frame.
export function useScrollVars() {
  useEffect(() => {
    let raf = 0
    const root = document.documentElement
    const update = () => {
      raf = 0
      const y = window.scrollY
      const max = root.scrollHeight - window.innerHeight
      root.style.setProperty('--scroll-y', y)
      root.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0)
      document.querySelectorAll('[data-scrub]').forEach((el) => {
        const [s, e] = (el.dataset.scrub || '0.85,0.45').split(',').map(Number)
        el.style.setProperty('--p', progressOf(el, s, e).toFixed(4))
      })
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])
}

export function useScrolled(threshold = 24) {
  const [v, setV] = useState(false)
  useEffect(() => {
    const on = () => setV(window.scrollY > threshold)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [threshold])
  return v
}

// Id of the section currently in the middle of the screen.
export function useActiveSection(ids) {
  const [active, setActive] = useState('')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) =>
          setActive((a) => (e.isIntersecting ? e.target.id : a === e.target.id ? '' : a))
        ),
      { rootMargin: '-45% 0px -50% 0px' }
    )
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [ids])
  return active
}

// Pointer-follow spotlight: sets --mx / --my on the hovered element.
export const spotlight = (e) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}
