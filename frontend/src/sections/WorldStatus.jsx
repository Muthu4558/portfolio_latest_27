import React from 'react'
import { hasWebGL } from '../lib/device'
import { useJourneyValue } from '../lib/journey'

// Says when the 3D scene is loading, and why if it could not start.
const WorldStatus = () => {
  const world = useJourneyValue('world')
  const problem = useJourneyValue('problem')
  const supported = hasWebGL()
  if (supported && world === 'ready') return null

  if (supported && world === 'loading') {
    return (
      <p role="status" className="fixed right-5 bottom-5 z-30 rounded-xl bg-navy px-4 py-3 font-medium text-white">
        Loading the 3D scene
      </p>
    )
  }

  return (
    <div role="alert" className="fixed right-4 bottom-4 left-4 z-30 rounded-2xl bg-mist p-5 text-navy sm:left-auto sm:max-w-sm">
      <p className="text-lg font-semibold">The 3D scene could not start</p>
      <p className="mt-1">
        {supported
          ? 'Reload the page to try again.'
          : 'Turn on “Use graphics acceleration when available” in your browser settings, then restart the browser.'}
      </p>
      {/* The technical reason, only while developing */}
      {import.meta.env.DEV && problem && <p className="mt-3 rounded-lg bg-white p-3 text-sm break-words">{problem}</p>}
      {supported && (
        <button type="button" className="key mt-4 mb-1 min-h-11 px-5 py-2" onClick={() => window.location.reload()}>
          Reload
        </button>
      )}
    </div>
  )
}

export default WorldStatus
