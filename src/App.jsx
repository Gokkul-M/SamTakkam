import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import { Marquee, About, Services, Audience, Formats, Approach, Principles, Quote, Faq } from './components/Sections.jsx'
import Contact from './components/Contact.jsx'
import Footer, { BackToTop } from './components/Footer.jsx'
import { useReveal, useScrollVars } from './hooks.js'

export default function App() {
  useReveal()
  useScrollVars()
  return (
    <>
      <div className="progress" aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Services />
        <Audience />
        <Formats />
        <Approach />
        <Principles />
        <Quote />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
    </>
  )
}
