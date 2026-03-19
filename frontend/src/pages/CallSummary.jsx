import { useState } from 'react'

export default function CallSummary({ summary, onNewCall }) {
  const [copied, setCopied] = useState(false)

  const fields = [
    { label: 'Customer Name', value: summary?.customerName, icon: '👤', color: 'from-blue-500/20 to-blue-600/10', border: 'border-blue-500/30', text: 'text-blue-300' },
    { label: 'Company', value: summary?.company, icon: '🏢', color: 'from-purple-500/20 to-purple-600/10', border: 'border-purple-500/30', text: 'text-purple-300' },
    { label: 'Budget', value: summary?.budget, icon: '💰', color: 'from-green-500/20 to-green-600/10', border: 'border-green-500/30', text: 'text-green-300' },
    { label: 'Pain Points', value: summary?.painPoints, icon: '🎯', color: 'from-orange-500/20 to-orange-600/10', border: 'border-orange-500/30', text: 'text-orange-300' },
    { label: 'Next Steps', value: summary?.nextSteps, icon: '📋', color: 'from-cyan-500/20 to-cyan-600/10', border: 'border-cyan-500/30', text: 'text-cyan-300' },
    { label: 'Deal Health', value: summary?.dealHealth, icon: '📊', color: 'from-pink-500/20 to-pink-600/10', border: 'border-pink-500/30', text: 'text-pink-300' },
  ]

  const getDealBadge = (health) => {
    if (!health) return { color: 'bg-gray-500/20 text-gray-400 border-gray-500/30', label: 'Unknown' }
    if (health.toLowerCase().includes('positive')) return { color: 'bg-green-500/20 text-green-400 border-green-500/40', label: '🟢 Positive' }
    if (health.toLowerCase().includes('neutral')) return { color: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40', label: '🟡 Neutral' }
    return { color: 'bg-red-500/20 text-red-400 border-red-500/40', label: '🔴 Needs Follow-up' }
  }

  const handleCopy = () => {
    const text = fields.map(f => `${f.label}: ${f.value || 'N/A'}`).join('\n')
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const dealBadge = getDealBadge(summary?.dealHealth)

  return (
    <div className="min-h-screen bg-[#080810] flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">

      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-green-700/10 rounded-full blur-[100px]"/>
        <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-purple-700/10 rounded-full blur-[100px]"/>
      </div>

      <div className="relative z-10 w-full max-w-2xl">

        {/* Success header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-500/10 border-2 border-green-500/30 mb-6 shadow-2xl shadow-green-500/10">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="#4ade80"/>
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">Call Complete!</h1>
          <p className="text-gray-400">AI has analyzed your conversation and generated the CRM summary</p>

          {/* Deal health badge */}
          <div className="mt-4 inline-flex">
            <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${dealBadge.color}`}>
              {dealBadge.label}
            </span>
          </div>
        </div>

        {/* CRM Card */}
        <div className="bg-white/[0.03] backdrop-blur-xl border border-white/10 rounded-3xl p-8 mb-6 shadow-2xl">

          <div className="flex items-center gap-3 mb-6 pb-6 border-b border-white/10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center border border-white/10">
              <span className="text-lg">📊</span>
            </div>
            <div>
              <h2 className="text-white font-semibold">CRM Summary</h2>
              <p className="text-gray-500 text-xs">Auto-generated from your call transcript</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {fields.map((field, i) => (
              <div
                key={i}
                className={`relative overflow-hidden bg-gradient-to-r ${field.color} border ${field.border} rounded-2xl p-4 flex items-start gap-4`}
              >
                <span className="text-2xl w-10 text-center flex-shrink-0">{field.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${field.text}`}>
                    {field.label}
                  </p>
                  <p className="text-gray-100 text-sm leading-relaxed break-words">
                    {field.value || <span className="text-gray-600 italic text-xs">Not detected in conversation</span>}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={onNewCall}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 transition-all text-white font-semibold py-4 rounded-2xl shadow-lg shadow-purple-500/20 hover:scale-[1.02]"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" fill="white"/>
              <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" fill="white"/>
            </svg>
            New Call
          </button>
          <button
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 transition-all text-white font-semibold py-4 rounded-2xl border border-white/10 hover:scale-[1.02]"
          >
            {copied ? (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" fill="#4ade80"/>
                </svg>
                <span className="text-green-400">Copied!</span>
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z" fill="currentColor"/>
                </svg>
                Copy Summary
              </>
            )}
          </button>
        </div>

        <p className="text-center text-gray-700 text-xs mt-6">
          Powered by Murf Falcon TTS • Groq AI • Murf AI Voice Hackathon 2026
        </p>
      </div>
    </div>
  )
}