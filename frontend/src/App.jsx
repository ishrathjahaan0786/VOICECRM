import { useState } from 'react'
import StartCall from './pages/StartCall'
import LiveCall from './pages/LiveCall'
import CallSummary from './pages/CallSummary'

export default function App() {
  const [screen, setScreen] = useState('start')
  const [summary, setSummary] = useState(null)

  return (
    <div className="min-h-screen bg-[#0f0f13]">
      {screen === 'start' && (
        <StartCall onStart={() => setScreen('live')} />
      )}
      {screen === 'live' && (
        <LiveCall onEnd={(data) => { setSummary(data); setScreen('summary') }} />
      )}
      {screen === 'summary' && (
        <CallSummary summary={summary} onNewCall={() => setScreen('start')} />
      )}
    </div>
  )
}
