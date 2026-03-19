import { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'

export default function LiveCall({ onEnd }) {
  const [transcript, setTranscript] = useState([])
  const [coaching, setCoaching] = useState([])
  const [isListening, setIsListening] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [currentWhisper, setCurrentWhisper] = useState('')
  const [tipCount, setTipCount] = useState(0)
  const [selectedLang, setSelectedLang] = useState('en-IN')
  const [currentSpeaker, setCurrentSpeaker] = useState('Rep')
  const socketRef = useRef(null)
  const recognitionRef = useRef(null)
  const timerRef = useRef(null)
  const transcriptEndRef = useRef(null)
  const listeningActive = useRef(false)
  const audioContextRef = useRef(null)
  const transcriptRef = useRef([])
  const currentSpeakerRef = useRef('Rep')

  const languages = [
    { code: 'en-IN', label: 'Hinglish', flag: '🇮🇳', desc: 'Hindi + English' },
    { code: 'en-US', label: 'English', flag: '🇺🇸', desc: 'English only' },
    { code: 'hi-IN', label: 'हिंदी', flag: '🇮🇳', desc: 'Hindi only' },
    { code: 'te-IN', label: 'Telugu', flag: '🇮🇳', desc: 'Telugu only' },
    { code: 'ta-IN', label: 'Tamil', flag: '🇮🇳', desc: 'Tamil only' },
  ]

  useEffect(() => {
    socketRef.current = io('http://localhost:3001')
    socketRef.current.on('coaching_tip', (data) => {
      setCurrentWhisper(data.tip)
      setTipCount(prev => prev + 1)
      setCoaching(prev => [{ tip: data.tip, time: new Date().toLocaleTimeString() }, ...prev])
      setTimeout(() => setCurrentWhisper(''), 6000)
      if (data.base64Audio) playBase64Audio(data.base64Audio, data.tip)
      else speakWithBrowser(data.tip)
    })
    socketRef.current.on('call_summary', (data) => onEnd(data))
    return () => {
      socketRef.current.disconnect()
      if (recognitionRef.current) recognitionRef.current.stop()
      clearInterval(timerRef.current)
      window.speechSynthesis.cancel()
    }
  }, [])

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [transcript])

  const playBase64Audio = async (base64Audio, fallbackText) => {
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
      }
      const ctx = audioContextRef.current
      if (ctx.state === 'suspended') await ctx.resume()
      const binaryString = atob(base64Audio)
      const bytes = new Uint8Array(binaryString.length)
      for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i)
      const decoded = await ctx.decodeAudioData(bytes.buffer)
      const source = ctx.createBufferSource()
      source.buffer = decoded
      source.connect(ctx.destination)
      source.start(0)
    } catch { speakWithBrowser(fallbackText) }
  }

  const speakWithBrowser = (text) => {
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.85
    utterance.pitch = 1.1
    utterance.volume = 1.0
    const go = () => {
      const voices = window.speechSynthesis.getVoices()
      const v = voices.find(v => v.name === 'Google US English') ||
        voices.find(v => v.name.includes('Google') && v.lang === 'en-US') ||
        voices.find(v => v.lang === 'en-US') || voices[0]
      if (v) utterance.voice = v
      window.speechSynthesis.speak(utterance)
    }
    if (window.speechSynthesis.getVoices().length === 0) {
      window.speechSynthesis.onvoiceschanged = go
    } else go()
  }

  const switchSpeaker = () => {
    const next = currentSpeakerRef.current === 'Rep' ? 'Customer' : 'Rep'
    currentSpeakerRef.current = next
    setCurrentSpeaker(next)
  }

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) { alert('Please use Google Chrome!'); return }
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)()
    }

    const startRecognition = () => {
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = true
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = selectedLang

      recognitionRef.current.onresult = (event) => {
        const result = event.results[event.results.length - 1]
        const text = result[0].transcript.trim()
        if (result.isFinal && text.length > 0) {
          const speaker = currentSpeakerRef.current
          const entry = { speaker, text, time: new Date().toLocaleTimeString() }
          transcriptRef.current = [...transcriptRef.current, entry]
          setTranscript([...transcriptRef.current])
          if (speaker === 'Rep') {
            socketRef.current.emit('transcript_update', { text })
          }
        }
      }

      recognitionRef.current.onend = () => {
        if (listeningActive.current) startRecognition()
      }
      recognitionRef.current.onerror = (e) => {
        if (e.error === 'no-speech' && listeningActive.current) startRecognition()
      }
      recognitionRef.current.start()
    }

    listeningActive.current = true
    currentSpeakerRef.current = 'Rep'
    setCurrentSpeaker('Rep')
    transcriptRef.current = []
    setTranscript([])
    startRecognition()
    setIsListening(true)
    timerRef.current = setInterval(() => setCallDuration(prev => prev + 1), 1000)
  }

  const endCall = () => {
    listeningActive.current = false
    if (recognitionRef.current) recognitionRef.current.stop()
    clearInterval(timerRef.current)
    setIsListening(false)
    window.speechSynthesis.cancel()
    socketRef.current.emit('end_call', { transcript: transcriptRef.current })
  }

  const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  const speakerColor = (s) => s === 'Rep' ? '#EA580C' : '#3B82F6'
  const speakerBg = (s) => s === 'Rep' ? 'rgba(234,88,12,0.08)' : 'rgba(59,130,246,0.08)'
  const speakerBorder = (s) => s === 'Rep' ? 'rgba(234,88,12,0.2)' : 'rgba(59,130,246,0.2)'
  const activeLang = languages.find(l => l.code === selectedLang)

  return (
    <div style={{ minHeight:'100vh', background:'#0a0a0f', display:'flex', flexDirection:'column', padding:16, fontFamily:"'DM Sans',system-ui,sans-serif", color:'white' }}>
      <style>{`
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes waveBar { 0%,100%{height:4px} 50%{height:20px} }
        @keyframes twinkle { 0%,100%{opacity:0.4} 50%{opacity:1} }
        @keyframes fadeIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes speakerPop { 0%{transform:scale(1)} 50%{transform:scale(1.08)} 100%{transform:scale(1)} }
      `}</style>

      {/* ── BACK ── */}
      <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:12 }}>
        <button onClick={() => window.location.reload()}
          style={{ display:'flex', alignItems:'center', gap:8, background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, padding:'8px 18px', color:'white', cursor:'pointer', fontSize:14, fontWeight:600, fontFamily:'inherit', transition:'all 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background='rgba(255,255,255,0.05)'}>
          ← Back
        </button>
        <span style={{ color:'rgba(255,255,255,0.3)', fontSize:13 }}>VoiceCRM — Live Session</span>
      </div>

      {/* ── LANGUAGE SELECTOR — only before call ── */}
      {!isListening && (
        <div style={{ marginBottom:12, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:'14px 18px', animation:'fadeIn 0.4s ease' }}>
          <p style={{ color:'rgba(255,255,255,0.4)', fontSize:11, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:12 }}>
            🌐 Select Call Language
          </p>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {languages.map(lang => (
              <button key={lang.code} onClick={() => setSelectedLang(lang.code)}
                style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:3, padding:'10px 18px', borderRadius:14, border:`1.5px solid ${selectedLang===lang.code?'#EA580C':'rgba(255,255,255,0.08)'}`, background:selectedLang===lang.code?'rgba(234,88,12,0.12)':'transparent', color:selectedLang===lang.code?'#EA580C':'rgba(255,255,255,0.45)', cursor:'pointer', fontFamily:'inherit', transition:'all 0.2s' }}>
                <span style={{ fontSize:20 }}>{lang.flag}</span>
                <span style={{ fontSize:13, fontWeight:700 }}>{lang.label}</span>
                <span style={{ fontSize:10, opacity:0.6 }}>{lang.desc}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── SPEAKER SWITCHER — only during call ── */}
      {isListening && (
        <div style={{ marginBottom:12, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:16, padding:'12px 18px', display:'flex', alignItems:'center', justifyContent:'space-between', animation:'fadeIn 0.3s ease' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ color:'rgba(255,255,255,0.4)', fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em' }}>Now speaking:</span>
            {/* Rep button */}
            <button onClick={() => { currentSpeakerRef.current = 'Rep'; setCurrentSpeaker('Rep') }}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 18px', borderRadius:12, border:`2px solid ${currentSpeaker==='Rep'?'#EA580C':'rgba(255,255,255,0.08)'}`, background:currentSpeaker==='Rep'?'rgba(234,88,12,0.15)':'transparent', color:currentSpeaker==='Rep'?'#EA580C':'rgba(255,255,255,0.4)', cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:14, transition:'all 0.2s', transform:currentSpeaker==='Rep'?'scale(1.04)':'scale(1)' }}>
              🎤 Rep (You)
              {currentSpeaker==='Rep' && <div style={{ width:8, height:8, borderRadius:'50%', background:'#EA580C', animation:'pulse 1s infinite' }}/>}
            </button>
            {/* Customer button */}
            <button onClick={() => { currentSpeakerRef.current = 'Customer'; setCurrentSpeaker('Customer') }}
              style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 18px', borderRadius:12, border:`2px solid ${currentSpeaker==='Customer'?'#3B82F6':'rgba(255,255,255,0.08)'}`, background:currentSpeaker==='Customer'?'rgba(59,130,246,0.15)':'transparent', color:currentSpeaker==='Customer'?'#3B82F6':'rgba(255,255,255,0.4)', cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:14, transition:'all 0.2s', transform:currentSpeaker==='Customer'?'scale(1.04)':'scale(1)' }}>
              👤 Customer
              {currentSpeaker==='Customer' && <div style={{ width:8, height:8, borderRadius:'50%', background:'#3B82F6', animation:'pulse 1s infinite' }}/>}
            </button>
          </div>

          {/* Quick swap button */}
          <button onClick={switchSpeaker}
            style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 20px', borderRadius:12, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.05)', color:'rgba(255,255,255,0.6)', cursor:'pointer', fontFamily:'inherit', fontWeight:700, fontSize:13, transition:'all 0.2s' }}
            onMouseEnter={e => { e.currentTarget.style.background='rgba(255,255,255,0.1)'; e.currentTarget.style.color='white' }}
            onMouseLeave={e => { e.currentTarget.style.background='rgba(255,255,255,0.05)'; e.currentTarget.style.color='rgba(255,255,255,0.6)' }}>
            ⇄ Switch Speaker
          </button>
        </div>
      )}

      {/* Tip bar */}
      {!isListening && (
        <div style={{ marginBottom:12, background:'rgba(59,130,246,0.06)', border:'1px solid rgba(59,130,246,0.12)', borderRadius:12, padding:'8px 16px', display:'flex', alignItems:'center', gap:10 }}>
          <span style={{ fontSize:14 }}>💡</span>
          <p style={{ color:'rgba(147,197,253,0.75)', fontSize:12, fontWeight:500 }}>
            Select language → Click Start Listening → Click <span style={{ color:'#EA580C', fontWeight:700 }}>Rep</span> or <span style={{ color:'#3B82F6', fontWeight:700 }}>Customer</span> button to switch speakers during the call
          </p>
        </div>
      )}

      {/* ── HEADER BAR ── */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:18, padding:'14px 24px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:9, height:9, borderRadius:'50%', background:isListening?'#4ade80':'#52525b', boxShadow:isListening?'0 0 8px rgba(74,222,128,0.7)':undefined, animation:isListening?'pulse 2s infinite':undefined }}/>
          <span style={{ color:'white', fontWeight:700, fontSize:15, letterSpacing:'-0.02em' }}>
            {isListening ? `Live — ${activeLang?.flag} ${activeLang?.label}` : 'Ready to Start'}
          </span>
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:20 }}>
          <div style={{ display:'flex', gap:20 }}>
            <div style={{ textAlign:'center' }}>
              <div style={{ color:'white', fontFamily:'monospace', fontSize:20, fontWeight:800 }}>{formatTime(callDuration)}</div>
              <div style={{ color:'rgba(255,255,255,0.25)', fontSize:10, fontWeight:600, textTransform:'uppercase' }}>Duration</div>
            </div>
            <div style={{ textAlign:'center' }}>
              <div style={{ color:'#EA580C', fontSize:20, fontWeight:800 }}>{tipCount}</div>
              <div style={{ color:'rgba(255,255,255,0.25)', fontSize:10, fontWeight:600, textTransform:'uppercase' }}>AI Tips</div>
            </div>
            <div style={{ textAlign:'center' }}>
              <div style={{ color:'#3B82F6', fontSize:20, fontWeight:800 }}>{transcript.length}</div>
              <div style={{ color:'rgba(255,255,255,0.25)', fontSize:10, fontWeight:600, textTransform:'uppercase' }}>Lines</div>
            </div>
          </div>

          {!isListening ? (
            <button onClick={startListening}
              style={{ background:'linear-gradient(135deg,#16a34a,#15803d)', color:'white', padding:'11px 24px', borderRadius:14, border:'none', cursor:'pointer', fontWeight:700, fontSize:14, display:'flex', alignItems:'center', gap:8, fontFamily:'inherit', boxShadow:'0 4px 16px rgba(22,163,74,0.3)', transition:'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform='translateY(-1px)'}
              onMouseLeave={e => e.currentTarget.style.transform='none'}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:'rgba(255,255,255,0.8)', animation:'pulse 1.5s infinite' }}/>
              Start Listening
            </button>
          ) : (
            <button onClick={endCall}
              style={{ background:'linear-gradient(135deg,#dc2626,#b91c1c)', color:'white', padding:'11px 24px', borderRadius:14, border:'none', cursor:'pointer', fontWeight:700, fontSize:14, fontFamily:'inherit', boxShadow:'0 4px 16px rgba(220,38,38,0.3)', transition:'all 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform='translateY(-1px)'}
              onMouseLeave={e => e.currentTarget.style.transform='none'}>
              End Call
            </button>
          )}
        </div>
      </div>

      {/* ── WHISPER BANNER ── */}
      {currentWhisper && (
        <div style={{ marginBottom:12, background:'linear-gradient(135deg,rgba(234,88,12,0.12),rgba(249,115,22,0.06))', border:'1.5px solid rgba(234,88,12,0.35)', borderRadius:18, padding:'14px 20px', display:'flex', alignItems:'center', gap:14, animation:'fadeIn 0.3s ease' }}>
          <div style={{ width:42, height:42, borderRadius:13, background:'rgba(234,88,12,0.18)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>🎧</div>
          <div style={{ flex:1 }}>
            <p style={{ color:'rgba(253,186,116,0.85)', fontSize:10, fontWeight:800, textTransform:'uppercase', letterSpacing:'0.12em', marginBottom:5 }}>Murf Falcon Whisper — &lt;130ms</p>
            <p style={{ color:'white', fontWeight:600, fontSize:15 }}>{currentWhisper}</p>
          </div>
          <div style={{ display:'flex', alignItems:'flex-end', gap:2.5 }}>
            {[5,9,14,10,7,13,9].map((h,i) => (
              <div key={i} style={{ width:3, background:'#EA580C', borderRadius:2, height:h, animation:`waveBar ${0.25+i*0.07}s ease-in-out infinite`, animationDelay:`${i*0.05}s` }}/>
            ))}
          </div>
        </div>
      )}

      {/* ── MAIN PANELS ── */}
      <div style={{ display:'flex', gap:12, flex:1, minHeight:0 }}>

        {/* Transcript */}
        <div style={{ flex:1, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:18, padding:'20px', display:'flex', flexDirection:'column', minHeight:400 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16, flexShrink:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontSize:16 }}>🎤</span>
              <h2 style={{ color:'rgba(255,255,255,0.5)', fontSize:11, fontWeight:800, textTransform:'uppercase', letterSpacing:'0.1em' }}>
                Live Transcript — {activeLang?.flag} {activeLang?.label}
              </h2>
            </div>
            <div style={{ display:'flex', gap:14, fontSize:11 }}>
              <span style={{ color:'#EA580C', fontWeight:700, display:'flex', alignItems:'center', gap:4 }}>
                <div style={{ width:6, height:6, borderRadius:'50%', background:'#EA580C', animation:'twinkle 2s infinite' }}/>Rep
              </span>
              <span style={{ color:'#3B82F6', fontWeight:700, display:'flex', alignItems:'center', gap:4 }}>
                <div style={{ width:6, height:6, borderRadius:'50%', background:'#3B82F6', animation:'twinkle 2s infinite', animationDelay:'0.5s' }}/>Customer
              </span>
            </div>
          </div>

          <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:10 }}>
            {transcript.length === 0 ? (
              <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flex:1, gap:14, opacity:0.35, padding:40, textAlign:'center' }}>
                <div style={{ fontSize:44 }}>🎤</div>
                <div>
                  <p style={{ fontSize:15, color:'rgba(255,255,255,0.7)', fontWeight:600, marginBottom:6 }}>Click Start Listening</p>
                  <p style={{ fontSize:12, color:'rgba(255,255,255,0.4)', lineHeight:1.7 }}>
                    Use the <span style={{ color:'#EA580C' }}>Rep</span> / <span style={{ color:'#3B82F6' }}>Customer</span> buttons above<br/>to switch who is speaking
                  </p>
                </div>
              </div>
            ) : (
              transcript.map((entry, i) => (
                <div key={i} style={{ display:'flex', gap:10, alignItems:'flex-start', animation:'fadeIn 0.3s ease' }}>
                  <div style={{ flexShrink:0, width:32, height:32, borderRadius:'50%', background:speakerBg(entry.speaker), border:`1.5px solid ${speakerBorder(entry.speaker)}`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, marginTop:2 }}>
                    {entry.speaker === 'Rep' ? '🎤' : '👤'}
                  </div>
                  <div style={{ flex:1, background:speakerBg(entry.speaker), border:`1px solid ${speakerBorder(entry.speaker)}`, borderRadius:14, borderTopLeftRadius:4, padding:'10px 14px' }}>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:5 }}>
                      <span style={{ fontSize:11, color:speakerColor(entry.speaker), fontWeight:800, textTransform:'uppercase', letterSpacing:'0.08em' }}>{entry.speaker}</span>
                      <span style={{ fontSize:10, color:'rgba(255,255,255,0.25)', fontFamily:'monospace' }}>{entry.time}</span>
                    </div>
                    <p style={{ color:'rgba(255,255,255,0.85)', fontSize:14, lineHeight:1.65 }}>{entry.text}</p>
                  </div>
                </div>
              ))
            )}
            <div ref={transcriptEndRef}/>
          </div>
        </div>

        {/* Coaching Panel */}
        <div style={{ width:300, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:18, padding:'20px', display:'flex', flexDirection:'column', minHeight:400 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16, flexShrink:0 }}>
            <div style={{ display:'flex', alignItems:'center', gap:8 }}>
              <span style={{ fontSize:16 }}>🧠</span>
              <h2 style={{ color:'rgba(255,255,255,0.5)', fontSize:11, fontWeight:800, textTransform:'uppercase', letterSpacing:'0.1em' }}>AI Coaching</h2>
            </div>
            {tipCount > 0 && (
              <div style={{ background:'rgba(234,88,12,0.15)', border:'1px solid rgba(234,88,12,0.25)', borderRadius:999, padding:'2px 10px' }}>
                <span style={{ color:'#EA580C', fontSize:12, fontWeight:800 }}>{tipCount}</span>
              </div>
            )}
          </div>

          <div style={{ flex:1, overflowY:'auto', display:'flex', flexDirection:'column', gap:10 }}>
            {coaching.length === 0 ? (
              <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', flex:1, gap:12, opacity:0.35, padding:20, textAlign:'center' }}>
                <div style={{ fontSize:40 }}>🧠</div>
                <p style={{ fontSize:13, color:'rgba(255,255,255,0.6)', lineHeight:1.6 }}>AI tips appear when Rep speaks</p>
              </div>
            ) : (
              coaching.map((c, i) => (
                <div key={i} style={{ background:i===0?'rgba(234,88,12,0.1)':'rgba(255,255,255,0.02)', border:`1px solid ${i===0?'rgba(234,88,12,0.25)':'rgba(255,255,255,0.05)'}`, borderRadius:14, padding:'12px 14px', position:'relative', animation:'fadeIn 0.3s ease' }}>
                  {i===0 && <div style={{ position:'absolute', top:10, right:10, width:7, height:7, borderRadius:'50%', background:'#EA580C', animation:'pulse 1.5s infinite' }}/>}
                  <p style={{ fontSize:10, color:i===0?'#EA580C':'rgba(255,255,255,0.25)', fontFamily:'monospace', fontWeight:700, marginBottom:6 }}>{c.time}</p>
                  <p style={{ color:i===0?'white':'rgba(255,255,255,0.6)', fontSize:13, lineHeight:1.65, fontWeight:i===0?600:400 }}>{c.tip}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}