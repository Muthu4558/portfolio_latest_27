import React, { Component, Suspense, lazy } from 'react'
import { hasWebGL } from './lib/device'
import { setJourney, useJourney } from './lib/journey'
import About from './sections/About'
import Apps from './sections/Apps'
import Contact from './sections/Contact'
import Experience from './sections/Experience'
import Footer from './sections/Footer'
import Hero from './sections/Hero'
import Navbar from './sections/Navbar'
import Projects from './sections/Projects'
import Shade from './sections/Shade'
import Skills from './sections/Skills'
import WorldStatus from './sections/WorldStatus'

const RETRY = 'world-retry'

// If the 3D files do not arrive, for example just after an update, reload the page once.
const loadWorld = async () => {
  try {
    const world = await import('./three/World')
    sessionStorage.removeItem(RETRY)
    return world
  } catch (error) {
    if (sessionStorage.getItem(RETRY)) throw error
    sessionStorage.setItem(RETRY, 'yes')
    window.location.reload()
    return new Promise(() => {})
  }
}

const World = lazy(loadWorld)

// If 3D fails, the rest of the website still works and <WorldStatus> says what happened.
class WorldGuard extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.error('The 3D scene stopped:', error)
    setJourney({ world: 'failed', problem: error.message })
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

const App = () => {
  useJourney()

  return (
    <>
      <Navbar />
      {hasWebGL() && (
        <WorldGuard>
          <Suspense fallback={null}>
            <World />
          </Suspense>
        </WorldGuard>
      )}
      <Shade />
      <WorldStatus />
      <main className="relative z-10">
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Apps />
        <Experience />
        <Contact />
      </main>
      <Footer />
    </>
  )
}

export default App
