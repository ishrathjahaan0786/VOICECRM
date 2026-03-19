import { useState, useEffect, useRef } from 'react'

export default function StartCall({ onStart }) {
  const [scrollY, setScrollY] = useState(0)
  const [visible, setVisible] = useState({})
  const [typedText, setTypedText] = useState('')
  const [showCursor, setShowCursor] = useState(true)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const [heroLoaded, setHeroLoaded] = useState(false)
  const [counters, setCounters] = useState({ ms: 0, reps: 0, deals: 0 })
  const [countersStarted, setCountersStarted] = useState(false)
  const [activeFeature, setActiveFeature] = useState(0)
  const [storyPhase, setStoryPhase] = useState(0)
  const observerRef = useRef(null)
  const storyRef = useRef(null)
  const featuresRef = useRef(null)
  const fullText = "Ask what their budget is first."

  // Hero load
  useEffect(() => {
    setTimeout(() => setHeroLoaded(true), 100)
  }, [])

  // Scroll tracking
  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY)

      // Story section phase tracking
      if (storyRef.current) {
        const rect = storyRef.current.getBoundingClientRect()
        const sectionHeight = storyRef.current.offsetHeight
        const scrolled = -rect.top
        const phase = Math.floor((scrolled / sectionHeight) * 3)
        setStoryPhase(Math.max(0, Math.min(2, phase)))
      }

      // Feature section horizontal tracking
      if (featuresRef.current) {
        const rect = featuresRef.current.getBoundingClientRect()
        const scrolled = -rect.top
        const total = featuresRef.current.offsetHeight - window.innerHeight
        const index = Math.floor((scrolled / total) * 3)
        setActiveFeature(Math.max(0, Math.min(2, index)))
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Mouse glow
  useEffect(() => {
    const handleMouse = (e) => setMousePos({ x: e.clientX, y: e.clientY })
    window.addEventListener('mousemove', handleMouse)
    return () => window.removeEventListener('mousemove', handleMouse)
  }, [])

  // Typing animation
  useEffect(() => {
    const delay = setTimeout(() => {
      let i = 0
      const timer = setInterval(() => {
        if (i < fullText.length) { setTypedText(fullText.slice(0, i + 1)); i++ }
        else clearInterval(timer)
      }, 58)
      return () => clearInterval(timer)
    }, 2400)
    const cursor = setInterval(() => setShowCursor(p => !p), 520)
    return () => { clearTimeout(delay); clearInterval(cursor) }
  }, [])

  // Intersection observer for reveals
  useEffect(() => {
    observerRef.current = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) {
          setVisible(p => ({ ...p, [e.target.id]: true }))
          // Start counters when stats section is visible
          if (e.target.id === 'stats-section' && !countersStarted) {
            setCountersStarted(true)
            animateCounters()
          }
        }
      }),
      { threshold: 0.15 }
    )
    document.querySelectorAll('[data-animate]').forEach(el => observerRef.current.observe(el))
    return () => observerRef.current?.disconnect()
  }, [countersStarted])

  // Counter animations
  const animateCounters = () => {
    const duration = 2000
    const start = Date.now()
    const targets = { ms: 130, reps: 10, deals: 50 }
    const timer = setInterval(() => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      setCounters({
        ms: Math.floor(ease * targets.ms),
        reps: Math.floor(ease * targets.reps),
        deals: Math.floor(ease * targets.deals)
      })
      if (progress === 1) clearInterval(timer)
    }, 16)
  }

  const reveal = (id, dir = 'up', delay = 0) => ({
    id,
    'data-animate': true,
    style: {
      opacity: visible[id] ? 1 : 0,
      transform: visible[id] ? 'none'
        : dir === 'up' ? 'translateY(50px)'
        : dir === 'left' ? 'translateX(-50px)'
        : dir === 'right' ? 'translateX(50px)'
        : 'scale(0.92)',
      transition: `opacity 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}s, transform 0.9s cubic-bezier(0.16,1,0.3,1) ${delay}s`
    }
  })

  // Word-by-word reveal for hero
  const words = ['Your', 'invisible', 'AI', 'sales', 'coach.']
  const words2 = ['Always', 'listening.']

  const storyPhases = [
    {
      label: 'The Problem',
      labelColor: '#FF3B30',
      headline: 'Every rep has been here.',
      body: 'The customer says "too expensive." Your mind goes blank. You panic and offer a discount before understanding their budget.',
      img: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=700&h=500&fit=crop',
      overlay: 'rgba(220,38,38,0.08)',
      card: { bg: 'rgba(255,255,255,0.97)', border: '#FECACA', icon: '💸', title: 'Deal Lost', value: '-₹50K', valueColor: '#FF3B30', tags: ['No coaching', 'Missed question'], tagBg: '#FEE2E2', tagColor: '#DC2626' }
    },
    {
      label: 'The Solution',
      labelColor: '#34C759',
      headline: 'VoiceCRM whispers the fix.',
      body: 'Murf Falcon detects the mistake and whispers "Ask what their budget is" into your earpiece — in under 130 milliseconds. You recover. The deal lives.',
      img: 'https://images.unsplash.com/photo-1551836022-4c4c79ecde51?w=700&h=500&fit=crop',
      overlay: 'rgba(52,199,89,0.06)',
      card: { bg: 'rgba(255,255,255,0.97)', border: '#A7F3D0', icon: '🎯', title: 'Deal Saved', value: '+₹80K', valueColor: '#34C759', tags: ['AI coaching', 'Perfect timing'], tagBg: '#ECFDF5', tagColor: '#059669' }
    },
    {
      label: 'Auto CRM',
      labelColor: '#FF9F0A',
      headline: 'Your CRM fills itself.',
      body: 'Call ends. AI generates your complete CRM summary — customer name, budget, pain points, next steps. Zero typing. Zero forgetting.',
      img: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=700&h=500&fit=crop',
      overlay: 'rgba(255,159,10,0.05)',
      card: { bg: 'rgba(255,255,255,0.97)', border: '#FDE68A', icon: '📋', title: 'CRM Auto-filled', value: '0 typing', valueColor: '#FF9F0A', tags: ['AI summary', 'Instant notes'], tagBg: '#FFFBEB', tagColor: '#D97706' }
    }
  ]

  const features = [
    { icon: '⚡', tag: 'Murf Falcon', title: 'Sub-130ms voice', desc: 'Faster than a human blink. Coaching arrives before you finish your sentence. No other TTS in the world can do this.', bg: '#FFF7ED', border: '#FED7AA', barColor: '#EA580C', tagBg: '#FFEDD5', tagColor: '#C2410C' },
    { icon: '🧠', tag: 'Groq AI', title: 'Real-time analysis', desc: 'Every word analyzed instantly. Missed questions detected. Deal-closing suggestions whispered to you live during the call.', bg: '#EFF6FF', border: '#BFDBFE', barColor: '#3B82F6', tagBg: '#DBEAFE', tagColor: '#1D4ED8' },
    { icon: '📋', tag: 'Auto CRM', title: 'Notes write themselves', desc: 'Call ends. CRM fills itself. Customer name, budget, pain points, next steps — with zero manual effort from you.', bg: '#ECFDF5', border: '#A7F3D0', barColor: '#059669', tagBg: '#D1FAE5', tagColor: '#065F46' },
  ]

  return (
    <div style={{ fontFamily:"'DM Sans','Outfit',system-ui,sans-serif", background:'#FFFFFF', color:'#1D1D1F', overflowX:'hidden' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,700;0,9..40,800;0,9..40,900;1,9..40,300;1,9..40,400&family=DM+Serif+Display:ital@0;1&display=swap');
        * { box-sizing:border-box; margin:0; padding:0; }
        @keyframes floatUp { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
        @keyframes floatRight { 0%,100%{transform:translateX(0)} 50%{transform:translateX(8px)} }
        @keyframes pulseRing { 0%{transform:scale(1);opacity:0.7} 100%{transform:scale(2.4);opacity:0} }
        @keyframes waveBar { 0%,100%{height:4px} 50%{height:22px} }
        @keyframes earbudPulse { 0%,100%{box-shadow:0 0 0 0 rgba(234,88,12,0.5),0 6px 24px rgba(234,88,12,0.3)} 50%{box-shadow:0 0 0 10px rgba(234,88,12,0),0 6px 32px rgba(234,88,12,0.5)} }
        @keyframes twinkle { 0%,100%{opacity:0.4} 50%{opacity:1} }
        @keyframes wordSlideUp { from{opacity:0;transform:translateY(28px)} to{opacity:1;transform:translateY(0)} }
        @keyframes heroScale { from{opacity:0;transform:scale(0.94)} to{opacity:1;transform:scale(1)} }
        @keyframes gradShift { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        @keyframes cardFloat { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-8px) rotate(-1deg)} }
        @keyframes cardFloat2 { 0%,100%{transform:translateY(0) rotate(1deg)} 50%{transform:translateY(-10px) rotate(1deg)} }
        @keyframes heartbeat { 0%,100%{transform:scale(1)} 50%{transform:scale(1.04)} }
        @keyframes slidePhase { from{opacity:0;transform:translateX(30px)} to{opacity:1;transform:translateX(0)} }
        @keyframes scanLine { 0%{top:-2px;opacity:0.6} 100%{top:100%;opacity:0} }

        .word-reveal { display:inline-block; animation:wordSlideUp 0.7s cubic-bezier(0.16,1,0.3,1) both; }
        .orange-text { background:linear-gradient(135deg,#EA580C,#F97316,#DC2626); background-size:200%; -webkit-background-clip:text; -webkit-text-fill-color:transparent; background-clip:text; animation:gradShift 4s ease infinite; }
        .serif { font-family:'DM Serif Display',Georgia,serif; }
        .float-up { animation:floatUp 4s ease-in-out infinite; }
        .float-right { animation:floatRight 5s ease-in-out infinite; }
        .earbud-glow { animation:earbudPulse 2.5s ease-in-out infinite; }
        .card-float { animation:cardFloat 5s ease-in-out infinite; }
        .card-float2 { animation:cardFloat2 6s ease-in-out infinite 0.5s; }
        .heartbeat { animation:heartbeat 2s ease-in-out infinite; }
        .phase-enter { animation:slidePhase 0.5s cubic-bezier(0.16,1,0.3,1) forwards; }

        .glass {
          background:rgba(255,255,255,0.82);
          backdrop-filter:blur(20px);
          -webkit-backdrop-filter:blur(20px);
          border:1px solid rgba(255,255,255,0.5);
          box-shadow:0 4px 24px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04), inset 0 1px 0 rgba(255,255,255,0.9);
        }

        .nav-link { color:#6E6E73; font-size:14px; font-weight:500; cursor:pointer; transition:color 0.2s; letter-spacing:-0.01em; }
        .nav-link:hover { color:#1D1D1F; }

        .btn-orange {
          display:inline-flex; align-items:center; gap:10px;
          background:#EA580C; color:white; font-weight:700; font-size:15px;
          padding:14px 28px; border-radius:980px; border:none; cursor:pointer;
          transition:all 0.25s cubic-bezier(0.16,1,0.3,1);
          letter-spacing:-0.02em; font-family:'DM Sans',sans-serif;
          box-shadow:0 4px 16px rgba(234,88,12,0.4), 0 1px 3px rgba(234,88,12,0.2);
        }
        .btn-orange:hover { background:#C2410C; transform:translateY(-2px); box-shadow:0 8px 28px rgba(234,88,12,0.5); }

        .btn-white-cta {
          display:inline-flex; align-items:center; gap:12px;
          background:white; color:#EA580C; font-weight:800; font-size:18px;
          padding:20px 44px; border-radius:980px; border:none; cursor:pointer;
          transition:all 0.25s; font-family:'DM Sans',sans-serif;
          box-shadow:0 8px 32px rgba(0,0,0,0.2); letter-spacing:-0.03em;
        }
        .btn-white-cta:hover { transform:translateY(-3px); box-shadow:0 16px 48px rgba(0,0,0,0.25); }

        .feature-bar { width:4px; border-radius:3px; transition:height 0.3s ease; }
        ::-webkit-scrollbar { width:5px; }
        ::-webkit-scrollbar-track { background:#F5F5F7; }
        ::-webkit-scrollbar-thumb { background:#FDBA74; border-radius:999px; }
      `}</style>

      {/* Mouse glow */}
      <div style={{ position:'fixed', pointerEvents:'none', zIndex:0, width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle, rgba(234,88,12,0.04), transparent 70%)', left:mousePos.x-250, top:mousePos.y-250, transition:'left 0.3s ease, top 0.3s ease' }}/>

      {/* ── NAV ── */}
      <nav style={{ position:'fixed', top:0, left:0, right:0, zIndex:50, transition:'all 0.4s', background:scrollY>50?'rgba(255,255,255,0.92)':'transparent', backdropFilter:scrollY>50?'blur(24px)':'none', borderBottom:scrollY>50?'1px solid rgba(0,0,0,0.06)':'none' }}>
        <div style={{ maxWidth:1280, margin:'0 auto', padding:'16px 48px', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ position:'relative' }}>
              <div style={{ width:38, height:38, borderRadius:12, background:'linear-gradient(135deg,#EA580C,#F97316)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 12px rgba(234,88,12,0.4)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" fill="white"/><path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" fill="white"/></svg>
              </div>
              <div style={{ position:'absolute', top:-3, right:-3, width:11, height:11, borderRadius:'50%', background:'#34C759', border:'2.5px solid white', animation:'twinkle 2s infinite' }}/>
            </div>
            <span style={{ fontWeight:900, fontSize:18, letterSpacing:'-0.05em', color:'#1D1D1F' }}>VoiceCRM</span>
          </div>
          <div style={{ display:'flex', gap:32 }}>
            {['Features','How it works','Technology'].map(t => <span key={t} className="nav-link">{t}</span>)}
          </div>
          <button onClick={onStart} className="btn-orange" style={{ padding:'10px 22px', fontSize:14, borderRadius:980 }}>
            <div style={{ width:7, height:7, borderRadius:'50%', background:'rgba(255,255,255,0.7)', animation:'twinkle 1.5s infinite' }}/>
            Start Now
          </button>
        </div>
      </nav>

      {/* ══════════════════════════════════════
          HERO — Centred, cinematic, word reveal
      ══════════════════════════════════════ */}
      <section style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'#FFFFFF', position:'relative', overflow:'hidden', padding:'120px 48px 80px', textAlign:'center' }}>

        {/* Warm dot grid */}
        <div style={{ position:'absolute', inset:0, opacity:0.5, backgroundImage:'radial-gradient(circle, #D6D3D1 1px, transparent 1px)', backgroundSize:'30px 30px' }}/>
        {/* Orange warm glow — very subtle, top right */}
        <div style={{ position:'absolute', top:'-20%', right:'-5%', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle, rgba(234,88,12,0.07) 0%, transparent 70%)', pointerEvents:'none' }}/>
        {/* Warm amber glow bottom left */}
        <div style={{ position:'absolute', bottom:'-20%', left:'-5%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle, rgba(251,191,36,0.05) 0%, transparent 70%)', pointerEvents:'none' }}/>

        {/* Badge */}
        <div style={{ opacity:heroLoaded?1:0, transform:heroLoaded?'none':'translateY(20px)', transition:'all 0.8s cubic-bezier(0.16,1,0.3,1)', display:'inline-flex', alignItems:'center', gap:8, background:'#FFF7ED', border:'1.5px solid #FED7AA', borderRadius:999, padding:'7px 18px', marginBottom:36 }}>
          <div style={{ display:'flex', gap:4 }}>
            {['#EA580C','#F59E0B','#34C759'].map((c,i) => <div key={i} style={{ width:6, height:6, borderRadius:'50%', background:c, animation:'twinkle 2s infinite', animationDelay:`${i*0.35}s` }}/>)}
          </div>
          <span style={{ fontSize:12, fontWeight:700, color:'#C2410C', letterSpacing:'0.08em', textTransform:'uppercase' }}>Murf AI Voice Hackathon 2026</span>
        </div>

        {/* Word-by-word headline */}
        <h1 style={{ fontSize:'clamp(56px,7vw,96px)', fontWeight:900, lineHeight:1.0, letterSpacing:'-4px', marginBottom:28, maxWidth:900 }}>
          <div style={{ marginBottom:6 }}>
            {words.map((word, i) => (
              <span key={i} className="word-reveal" style={{ animationDelay:`${0.1 + i*0.1}s`, marginRight: i < words.length-1 ? '0.22em' : 0, color:'#1D1D1F' }}>{word}</span>
            ))}
          </div>
          <div>
            {words2.map((word, i) => (
              <span key={i} className={`word-reveal ${i===1?'orange-text':''}`} style={{ animationDelay:`${0.6 + i*0.12}s`, marginRight: i < words2.length-1 ? '0.22em' : 0, color: i===0?'#1D1D1F':undefined }}>
                {i===0 ? <span className="serif" style={{ fontStyle:'italic', fontWeight:300, WebkitTextFillColor:'#1D1D1F' }}>{word}</span> : word}
              </span>
            ))}
          </div>
        </h1>

        {/* Subtitle */}
        <p style={{ fontSize:21, color:'#6E6E73', lineHeight:1.7, maxWidth:560, marginBottom:44, opacity:heroLoaded?1:0, transform:heroLoaded?'none':'translateY(20px)', transition:'all 1s cubic-bezier(0.16,1,0.3,1) 0.7s', fontWeight:400 }}>
          Whispers deal-saving tips into your earpiece during live sales calls. Powered by{' '}
          <span style={{ color:'#EA580C', fontWeight:700 }}>Murf Falcon</span> in under{' '}
          <span style={{ background:'#FFF7ED', color:'#C2410C', fontWeight:800, padding:'2px 8px', borderRadius:7, display:'inline-block' }}>130ms</span>.
        </p>

        {/* CTA */}
        <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:72, opacity:heroLoaded?1:0, transform:heroLoaded?'none':'translateY(20px)', transition:'all 1s cubic-bezier(0.16,1,0.3,1) 0.9s' }}>
          <button onClick={onStart} className="btn-orange" style={{ fontSize:17, padding:'17px 36px' }}>
            <div style={{ position:'relative' }}>
              <div style={{ width:10, height:10, borderRadius:'50%', background:'rgba(255,255,255,0.8)' }}/>
              <div style={{ position:'absolute', inset:0, borderRadius:'50%', background:'rgba(255,255,255,0.5)', animation:'pulseRing 1.8s ease-out infinite' }}/>
            </div>
            Start Your First Call
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M12 5l7 7-7 7" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <span style={{ fontSize:14, color:'#86868B', fontWeight:500 }}>Free · No signup · Chrome only</span>
        </div>

        {/* Hero visual — full width, Apple product page style */}
        <div style={{ width:'100%', maxWidth:1000, position:'relative', opacity:heroLoaded?1:0, transform:heroLoaded?'scale(1)':'scale(0.93)', transition:'all 1.2s cubic-bezier(0.16,1,0.3,1) 0.4s' }}>

          {/* Main photo — rounded, warm shadow */}
          <div style={{ borderRadius:28, overflow:'hidden', border:'1px solid rgba(0,0,0,0.06)', boxShadow:'0 40px 100px rgba(234,88,12,0.12), 0 16px 48px rgba(0,0,0,0.1)', position:'relative' }}>
            <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=1000&h=500&fit=crop" alt="Sales professional" style={{ width:'100%', height:480, objectFit:'cover', display:'block' }}/>
            <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(28,25,23,0.5) 0%, transparent 50%)' }}/>

            {/* Scan line effect */}
            <div style={{ position:'absolute', left:0, right:0, height:2, background:'linear-gradient(90deg, transparent, rgba(234,88,12,0.4), transparent)', animation:'scanLine 4s ease-in-out infinite', animationDelay:'2s' }}/>
          </div>

          {/* LEFT EARBUD — floating on photo */}
          <div style={{ position:'absolute', top:'20%', left:'-3%', zIndex:20 }}>
            <div style={{ position:'relative' }}>
              {[1,2,3].map(i => (
                <div key={i} style={{ position:'absolute', inset:`-${i*10}px`, borderRadius:'50%', border:`1.5px solid rgba(234,88,12,${0.5-i*0.13})`, animation:`pulseRing ${1.7+i*0.4}s ease-out infinite`, animationDelay:`${i*0.3}s` }}/>
              ))}
              <div className="earbud-glow" style={{ width:58, height:58, borderRadius:'50%', background:'linear-gradient(135deg,#EA580C,#F97316)', display:'flex', alignItems:'center', justifyContent:'center', border:'3px solid white', position:'relative', zIndex:2, boxShadow:'0 8px 32px rgba(234,88,12,0.4)' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M3 18c0 1.1.9 2 2 2h1v-4H5c-1.1 0-2 .9-2 2zm16-2h-1v4h1c1.1 0 2-.9 2-2s-.9-2-2-2z" fill="white"/><path d="M12 3C7.03 3 3 7.03 3 12v2h2v-2c0-3.87 3.13-7 7-7s7 3.13 7 7v2h2v-2c0-4.97-4.03-9-9-9z" fill="white" opacity="0.85"/></svg>
              </div>
              {/* Earbud label */}
              <div className="float-up glass" style={{ position:'absolute', top:-64, left:-12, borderRadius:14, padding:'10px 14px', whiteSpace:'nowrap' }}>
                <div style={{ fontSize:10, color:'#EA580C', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:2 }}>🎧 Murf Falcon</div>
                <div style={{ fontSize:12, color:'#1D1D1F', fontWeight:700 }}>128ms whisper</div>
              </div>
            </div>
          </div>

          {/* RIGHT EARBUD */}
          <div style={{ position:'absolute', top:'20%', right:'-3%', zIndex:20 }}>
            <div style={{ position:'relative' }}>
              {[1,2].map(i => (
                <div key={i} style={{ position:'absolute', inset:`-${i*9}px`, borderRadius:'50%', border:`1.5px solid rgba(217,119,6,${0.4-i*0.1})`, animation:`pulseRing ${2+i*0.4}s ease-out infinite`, animationDelay:`${i*0.35}s` }}/>
              ))}
              <div style={{ width:58, height:58, borderRadius:'50%', background:'linear-gradient(135deg,#D97706,#F59E0B)', display:'flex', alignItems:'center', justifyContent:'center', border:'3px solid white', position:'relative', zIndex:2, boxShadow:'0 8px 32px rgba(217,119,6,0.4)' }}>
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M3 18c0 1.1.9 2 2 2h1v-4H5c-1.1 0-2 .9-2 2zm16-2h-1v4h1c1.1 0 2-.9 2-2s-.9-2-2-2z" fill="white"/><path d="M12 3C7.03 3 3 7.03 3 12v2h2v-2c0-3.87 3.13-7 7-7s7 3.13 7 7v2h2v-2c0-4.97-4.03-9-9-9z" fill="white" opacity="0.85"/></svg>
              </div>
              <div className="float-right glass" style={{ position:'absolute', top:-64, right:-12, borderRadius:14, padding:'10px 14px', whiteSpace:'nowrap' }}>
                <div style={{ fontSize:10, color:'#D97706', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.1em', marginBottom:2 }}>🔊 AI Audio</div>
                <div style={{ fontSize:12, color:'#1D1D1F', fontWeight:700 }}>Crystal clear</div>
              </div>
            </div>
          </div>

          {/* Whisper card — bottom left, typing animation */}
          <div className="card-float glass" style={{ position:'absolute', bottom:24, left:24, borderRadius:18, padding:'16px 20px', width:260, borderLeft:'3px solid #EA580C' }}>
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
              <div style={{ display:'flex', gap:2.5, alignItems:'flex-end' }}>
                {[5,9,15,11,7,14,9].map((h,i) => (
                  <div key={i} style={{ width:3, background:'#EA580C', borderRadius:2, height:h, animation:`waveBar ${0.25+i*0.07}s ease-in-out infinite`, animationDelay:`${i*0.05}s` }}/>
                ))}
              </div>
              <span style={{ fontSize:10, color:'#EA580C', fontWeight:800, textTransform:'uppercase', letterSpacing:'0.1em' }}>Falcon Whisper</span>
            </div>
            <p style={{ fontSize:13, color:'#1D1D1F', fontWeight:600, lineHeight:1.5 }}>
              "{typedText}<span style={{ opacity:showCursor?1:0 }}>|</span>"
            </p>
          </div>

          {/* Live indicator — bottom right */}
          <div className="card-float2 glass" style={{ position:'absolute', bottom:24, right:24, borderRadius:14, padding:'12px 18px', display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ position:'relative' }}>
              <div style={{ width:10, height:10, borderRadius:'50%', background:'#34C759' }}/>
              <div style={{ position:'absolute', inset:0, borderRadius:'50%', background:'#34C759', animation:'pulseRing 1.5s ease-out infinite' }}/>
            </div>
            <div>
              <div style={{ fontSize:13, color:'#1D1D1F', fontWeight:700 }}>Live Call Active</div>
              <div style={{ fontSize:11, color:'#86868B', fontWeight:500 }}>AI coach listening...</div>
            </div>
          </div>

          {/* Groq AI badge — top right */}
          <div className="glass" style={{ position:'absolute', top:20, right:20, borderRadius:14, padding:'10px 14px', display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:32, height:32, borderRadius:10, background:'linear-gradient(135deg,#6D28D9,#4F46E5)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>🧠</div>
            <div>
              <div style={{ fontSize:12, color:'#1D1D1F', fontWeight:700 }}>Groq AI</div>
              <div style={{ fontSize:11, color:'#34C759', fontWeight:600, display:'flex', alignItems:'center', gap:4 }}>
                <div style={{ width:5, height:5, borderRadius:'50%', background:'#34C759', animation:'twinkle 1.5s infinite' }}/>
                Analyzing...
              </div>
            </div>
          </div>
        </div>

        {/* Scroll cue */}
        <div style={{ position:'absolute', bottom:28, left:'50%', transform:'translateX(-50%)', display:'flex', flexDirection:'column', alignItems:'center', gap:8, color:'#C7C7CC', animation:'floatUp 3s ease-in-out infinite' }}>
          <span style={{ fontSize:11, fontWeight:700, letterSpacing:'0.15em', textTransform:'uppercase' }}>Scroll</span>
          <div style={{ width:1, height:40, background:'linear-gradient(to bottom, #EA580C, transparent)' }}/>
        </div>
      </section>

      {/* ══════════════════════════════════════
          COUNTER STATS — Apple-style numbers
      ══════════════════════════════════════ */}
      <section id="stats-section" data-animate style={{ padding:'80px 48px', background:'#F5F5F7', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', top:'50%', left:'50%', transform:'translate(-50%,-50%)', width:600, height:300, background:'radial-gradient(ellipse, rgba(234,88,12,0.04), transparent 70%)', pointerEvents:'none' }}/>
        <div style={{ maxWidth:900, margin:'0 auto', display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:2, position:'relative', zIndex:2 }}>
          {[
            { value:`<${counters.ms}ms`, label:'Murf Falcon response time', sub:'Faster than a blink', color:'#EA580C' },
            { value:`${counters.reps}M+`, label:'Sales reps worldwide', sub:'All losing deals the same way', color:'#3B82F6' },
            { value:`${counters.deals}K+`, label:'Deals saved with AI coaching', sub:'And counting every day', color:'#34C759' },
          ].map((s,i) => (
            <div key={i} style={{ textAlign:'center', padding:'48px 32px', background: i===1?'rgba(255,255,255,0.7)':'transparent', borderRadius: i===1?20:0, border: i===1?'1px solid rgba(0,0,0,0.05)':'' }}>
              <div style={{ fontSize:'clamp(44px,5vw,68px)', fontWeight:900, color:s.color, letterSpacing:'-3px', marginBottom:8, lineHeight:1 }}>{s.value}</div>
              <div style={{ fontSize:16, color:'#1D1D1F', fontWeight:700, marginBottom:4, letterSpacing:'-0.02em' }}>{s.label}</div>
              <div style={{ fontSize:13, color:'#86868B', fontWeight:500 }}>{s.sub}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════
          STICKY SCROLL STORY
          Problem → Solution → CRM
      ══════════════════════════════════════ */}
      <section ref={storyRef} style={{ height:'300vh', position:'relative' }}>
        <div style={{ position:'sticky', top:0, height:'100vh', display:'flex', alignItems:'center', overflow:'hidden', background:'#FFFFFF' }}>

          {/* Left — stays fixed */}
          <div style={{ width:'45%', padding:'0 48px 0 80px', flexShrink:0 }}>
            <div key={storyPhase} className="phase-enter">
              <div style={{ display:'inline-flex', alignItems:'center', gap:8, background:`${storyPhases[storyPhase].labelColor}15`, border:`1.5px solid ${storyPhases[storyPhase].labelColor}40`, borderRadius:999, padding:'6px 14px', marginBottom:24 }}>
                <div style={{ width:7, height:7, borderRadius:'50%', background:storyPhases[storyPhase].labelColor, animation:'twinkle 1.5s infinite' }}/>
                <span style={{ fontSize:11, color:storyPhases[storyPhase].labelColor, fontWeight:800, textTransform:'uppercase', letterSpacing:'0.1em' }}>{storyPhases[storyPhase].label}</span>
              </div>
              <h2 className="serif" style={{ fontSize:'clamp(36px,4vw,54px)', fontWeight:400, fontStyle:'italic', color:'#1D1D1F', lineHeight:1.1, letterSpacing:'-1.5px', marginBottom:24 }}>
                {storyPhases[storyPhase].headline}
              </h2>
              <p style={{ fontSize:18, color:'#6E6E73', lineHeight:1.8, marginBottom:32, fontWeight:400 }}>
                {storyPhases[storyPhase].body}
              </p>
              {/* Phase dots */}
              <div style={{ display:'flex', gap:8 }}>
                {[0,1,2].map(i => (
                  <div key={i} onClick={() => {
                    const target = storyRef.current
                    const phase = i / 3
                    window.scrollTo({ top: target.offsetTop + phase * target.offsetHeight, behavior:'smooth' })
                  }} style={{ width: i===storyPhase?28:8, height:8, borderRadius:999, background: i===storyPhase?storyPhases[storyPhase].labelColor:'#E5E5EA', transition:'all 0.4s', cursor:'pointer' }}/>
                ))}
              </div>
            </div>
          </div>

          {/* Right — changes with scroll */}
          <div style={{ flex:1, height:'100%', display:'flex', alignItems:'center', justifyContent:'center', padding:'0 80px 0 0', position:'relative' }}>
            <div key={storyPhase} className="phase-enter" style={{ width:'100%', position:'relative' }}>

              {/* Photo */}
              <div style={{ borderRadius:24, overflow:'hidden', border:'1px solid rgba(0,0,0,0.06)', boxShadow:'0 24px 60px rgba(0,0,0,0.12)', position:'relative' }}>
                <img src={storyPhases[storyPhase].img} alt="" style={{ width:'100%', height:400, objectFit:'cover', filter:'brightness(0.72) saturate(0.85)' }}/>
                <div style={{ position:'absolute', inset:0, background:`linear-gradient(to top, rgba(10,5,0,0.9) 0%, ${storyPhases[storyPhase].overlay} 100%)` }}/>
              </div>

              {/* Earbud on solution phase */}
              {storyPhase === 1 && (
                <div style={{ position:'absolute', top:'18%', right:-24, zIndex:20 }}>
                  <div style={{ position:'relative' }}>
                    {[1,2,3].map(i => (
                      <div key={i} style={{ position:'absolute', inset:`-${i*9}px`, borderRadius:'50%', border:`1.5px solid rgba(234,88,12,${0.5-i*0.12})`, animation:`pulseRing ${1.7+i*0.4}s ease-out infinite`, animationDelay:`${i*0.3}s` }}/>
                    ))}
                    <div className="earbud-glow" style={{ width:56, height:56, borderRadius:'50%', background:'linear-gradient(135deg,#EA580C,#F97316)', display:'flex', alignItems:'center', justifyContent:'center', border:'3px solid white', position:'relative', zIndex:2 }}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M3 18c0 1.1.9 2 2 2h1v-4H5c-1.1 0-2 .9-2 2zm16-2h-1v4h1c1.1 0 2-.9 2-2s-.9-2-2-2z" fill="white"/><path d="M12 3C7.03 3 3 7.03 3 12v2h2v-2c0-3.87 3.13-7 7-7s7 3.13 7 7v2h2v-2c0-4.97-4.03-9-9-9z" fill="white" opacity="0.8"/></svg>
                    </div>
                    <div style={{ position:'absolute', left:68, top:'50%', transform:'translateY(-50%)', background:'white', borderRadius:14, padding:'10px 14px', width:160, border:'1.5px solid #FED7AA', boxShadow:'0 8px 24px rgba(234,88,12,0.12)', whiteSpace:'nowrap' }}>
                      <div style={{ fontSize:10, color:'#EA580C', fontWeight:800, marginBottom:5, textTransform:'uppercase' }}>🎧 Earbuds Active</div>
                      <div style={{ fontSize:12, color:'#1D1D1F', fontWeight:700, marginBottom:6 }}>"Ask their budget"</div>
                      <div style={{ display:'flex', alignItems:'flex-end', gap:2 }}>
                        {[4,8,12,9,5,13,8].map((h,i) => (
                          <div key={i} style={{ width:2.5, background:'#EA580C', borderRadius:2, height:h, animation:`waveBar ${0.2+i*0.06}s ease-in-out infinite`, animationDelay:`${i*0.05}s` }}/>
                        ))}
                        <span style={{ fontSize:10, color:'#EA580C', marginLeft:4, fontWeight:700 }}>128ms</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Overlay card */}
              <div style={{ position:'absolute', bottom:20, left:20, right:20, background:storyPhases[storyPhase].card.bg, backdropFilter:'blur(20px)', borderRadius:16, padding:'16px 20px', border:`1.5px solid ${storyPhases[storyPhase].card.border}`, boxShadow:'0 8px 32px rgba(0,0,0,0.1)' }}>
                <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:10 }}>
                  <div style={{ width:40, height:40, borderRadius:12, background:`${storyPhases[storyPhase].card.border}50`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>{storyPhases[storyPhase].card.icon}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ color:storyPhases[storyPhase].card.valueColor, fontWeight:800, fontSize:15, letterSpacing:'-0.03em' }}>{storyPhases[storyPhase].card.title}</div>
                    <div style={{ color:'#86868B', fontSize:12, fontWeight:500 }}>AI powered</div>
                  </div>
                  <div style={{ color:storyPhases[storyPhase].card.valueColor, fontWeight:900, fontSize:22, letterSpacing:'-0.05em' }}>{storyPhases[storyPhase].card.value}</div>
                </div>
                <div style={{ display:'flex', gap:6 }}>
                  {storyPhases[storyPhase].card.tags.map(t => (
                    <span key={t} style={{ fontSize:11, background:storyPhases[storyPhase].card.tagBg, color:storyPhases[storyPhase].card.tagColor, padding:'3px 10px', borderRadius:999, fontWeight:600 }}>{t}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FEATURES — Sticky scroll horizontal
      ══════════════════════════════════════ */}
      <section ref={featuresRef} style={{ height:'250vh', position:'relative' }}>
        <div style={{ position:'sticky', top:0, height:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'#F5F5F7', overflow:'hidden', padding:'0 48px' }}>

          <div {...reveal('feat-title')} style={{ textAlign:'center', marginBottom:60, ...reveal('feat-title').style }}>
            <h2 style={{ fontSize:'clamp(36px,5vw,60px)', fontWeight:900, color:'#1D1D1F', letterSpacing:'-2.5px', marginBottom:14 }}>
              Built <span className="serif" style={{ fontStyle:'italic', fontWeight:300 }}>different.</span>
            </h2>
            <p style={{ fontSize:18, color:'#6E6E73' }}>Three technologies. One invisible edge.</p>
          </div>

          {/* Feature cards — active one scales up */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16, maxWidth:1100, width:'100%' }}>
            {features.map((f, i) => (
              <div key={i} style={{ background:i===activeFeature?f.bg:'white', border:`1.5px solid ${i===activeFeature?f.border:'#E5E5EA'}`, borderRadius:20, padding:'28px', transition:'all 0.5s cubic-bezier(0.16,1,0.3,1)', transform:i===activeFeature?'scale(1.04)':'scale(0.97)', boxShadow:i===activeFeature?`0 20px 48px rgba(0,0,0,0.1), 0 4px 16px rgba(0,0,0,0.06)`:'none', opacity:i===activeFeature?1:0.6 }}>
                {/* Animated bars */}
                <div style={{ display:'flex', alignItems:'flex-end', gap:3, marginBottom:20, height:32 }}>
                  {[4,8,16,12,7,14,10,5,13,9].map((h,j) => (
                    <div key={j} style={{ width:4, background:f.barColor, borderRadius:3, height:i===activeFeature?h:h*0.5, opacity:i===activeFeature?0.8:0.3, animation:i===activeFeature?`waveBar ${0.3+j*0.08}s ease-in-out infinite`:undefined, animationDelay:`${j*0.06}s`, transition:'height 0.3s, opacity 0.3s' }}/>
                  ))}
                </div>
                <div style={{ display:'inline-flex', alignItems:'center', gap:6, background:f.tagBg, border:`1.5px solid ${f.border}`, borderRadius:999, padding:'4px 12px', marginBottom:14 }}>
                  <span style={{ fontSize:11, color:f.tagColor, fontWeight:700 }}>{f.tag}</span>
                </div>
                <h3 style={{ fontSize:22, fontWeight:900, color:'#1D1D1F', letterSpacing:'-0.04em', marginBottom:10 }}>{f.title}</h3>
                <p style={{ fontSize:15, color:'#6E6E73', lineHeight:1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Progress dots */}
          <div style={{ display:'flex', gap:8, marginTop:40 }}>
            {[0,1,2].map(i => (
              <div key={i} style={{ width:i===activeFeature?28:8, height:8, borderRadius:999, background:i===activeFeature?features[i].barColor:'#D1D1D6', transition:'all 0.4s' }}/>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          HOW IT WORKS — Timeline with colour transition
      ══════════════════════════════════════ */}
      <section style={{ padding:'100px 48px', background:'#FFFFFF', position:'relative' }}>
        <div style={{ position:'absolute', inset:0, opacity:0.25, backgroundImage:'radial-gradient(circle, #D6D3D1 1px, transparent 1px)', backgroundSize:'30px 30px' }}/>
        <div style={{ maxWidth:860, margin:'0 auto', position:'relative', zIndex:2 }}>
          <div {...reveal('how-title')} style={{ textAlign:'center', marginBottom:64, ...reveal('how-title').style }}>
            <h2 style={{ fontSize:'clamp(36px,5vw,60px)', fontWeight:900, color:'#1D1D1F', letterSpacing:'-2.5px', marginBottom:14 }}>
              How it <span className="serif" style={{ fontStyle:'italic', fontWeight:300 }}>works.</span>
            </h2>
            <p style={{ fontSize:18, color:'#6E6E73' }}>From first word to CRM — fully automatic.</p>
          </div>

          {/* Timeline */}
          <div style={{ position:'relative' }}>
            <div style={{ position:'absolute', left:26, top:28, bottom:28, width:2, background:'linear-gradient(to bottom, #EA580C, #F59E0B, #34C759, #3B82F6)', borderRadius:2 }}/>
            {[
              { id:'h0', icon:'📞', color:'#EA580C', bg:'#FFF7ED', bc:'#FED7AA', num:'01', title:'You start a call', desc:'Click Start Listening. VoiceCRM activates your mic and connects to Groq AI and Murf Falcon in milliseconds. Put on your earpiece.', d:0 },
              { id:'h1', icon:'🧠', color:'#F59E0B', bg:'#FFFBEB', bc:'#FDE68A', num:'02', title:'AI listens in real time', desc:'Every sentence analyzed by Groq AI. Missed questions, poor objection handling, and missed opportunities detected instantly.', d:0.1 },
              { id:'h2', icon:'🎧', color:'#34C759', bg:'#ECFDF5', bc:'#A7F3D0', num:'03', title:'Falcon whispers the fix', desc:'Under 130ms — Murf Falcon speaks the coaching tip in your earpiece. The customer hears nothing. You hear everything.', d:0.2 },
              { id:'h3', icon:'📋', color:'#3B82F6', bg:'#EFF6FF', bc:'#BFDBFE', num:'04', title:'CRM fills itself', desc:'Call ends. AI generates your complete summary — customer name, budget, pain points, next steps. Zero typing required.', d:0.3 },
            ].map(s => (
              <div key={s.id} {...reveal(s.id,'left',s.d)} style={{ display:'flex', gap:20, marginBottom:14, paddingLeft:56, position:'relative', ...reveal(s.id,'left',s.d).style }}>
                <div style={{ position:'absolute', left:14, top:18, width:26, height:26, borderRadius:'50%', background:s.color, display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:900, color:'white', border:'3px solid white', boxShadow:`0 0 0 2px ${s.color}50`, zIndex:10 }}>
                  {parseInt(s.num)}
                </div>
                <div style={{ flex:1, background:s.bg, border:`1.5px solid ${s.bc}`, borderRadius:18, padding:'22px 26px', borderLeft:`3px solid ${s.color}`, display:'flex', gap:16, alignItems:'flex-start', boxShadow:'0 2px 8px rgba(0,0,0,0.04)', transition:'all 0.3s' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow='0 8px 32px rgba(0,0,0,0.08)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow='0 2px 8px rgba(0,0,0,0.04)'}>
                  <span style={{ fontSize:28 }}>{s.icon}</span>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:6 }}>
                      <span style={{ fontSize:11, color:'#86868B', fontFamily:'monospace', fontWeight:700 }}>{s.num}</span>
                      <h3 style={{ fontSize:18, fontWeight:800, color:'#1D1D1F', letterSpacing:'-0.04em' }}>{s.title}</h3>
                    </div>
                    <p style={{ fontSize:14, color:'#6E6E73', lineHeight:1.7 }}>{s.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          TEAM CARDS — Apple gray
      ══════════════════════════════════════ */}
      <section style={{ padding:'80px 48px 100px', background:'#F5F5F7' }}>
        <div style={{ maxWidth:1200, margin:'0 auto' }}>
          <div {...reveal('team-title')} style={{ textAlign:'center', marginBottom:52, ...reveal('team-title').style }}>
            <h2 style={{ fontSize:'clamp(32px,4vw,52px)', fontWeight:900, color:'#1D1D1F', letterSpacing:'-2px', marginBottom:12 }}>
              Built for <span className="serif" style={{ fontStyle:'italic', fontWeight:300 }}>real</span> sales teams.
            </h2>
            <p style={{ fontSize:17, color:'#6E6E73' }}>Every rep. Every call. Every industry.</p>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:16 }}>
            {[
              { id:'t0', img:'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=300&fit=crop&crop=face', name:'Enterprise Sales', role:'Large deals · Complex negotiations', tip:'"Ask who else is involved in this decision"', tipBg:'#FFF7ED', tipBorder:'#FED7AA', tipColor:'#C2410C', earBg:'linear-gradient(135deg,#EA580C,#F97316)', d:0 },
              { id:'t1', img:'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=300&fit=crop&crop=face', name:'Inside Sales', role:'High volume · Fast-paced calls', tip:'"Ask what problem they want to solve first"', tipBg:'#EFF6FF', tipBorder:'#BFDBFE', tipColor:'#1D4ED8', earBg:'linear-gradient(135deg,#3B82F6,#6366F1)', d:0.1 },
              { id:'t2', img:'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=300&fit=crop&crop=face', name:'SDR Teams', role:'Discovery · Qualification calls', tip:'"Say how other companies solved this problem"', tipBg:'#ECFDF5', tipBorder:'#A7F3D0', tipColor:'#065F46', earBg:'linear-gradient(135deg,#059669,#0D9488)', d:0.2 },
            ].map(p => (
              <div key={p.id} {...reveal(p.id,'up',p.d)} style={{ background:'white', borderRadius:20, overflow:'hidden', border:'1.5px solid #E5E5EA', boxShadow:'0 2px 12px rgba(0,0,0,0.05)', transition:'all 0.35s cubic-bezier(0.16,1,0.3,1)', ...reveal(p.id,'up',p.d).style }}
                onMouseEnter={e => { e.currentTarget.style.transform='translateY(-6px)'; e.currentTarget.style.boxShadow='0 16px 40px rgba(234,88,12,0.1), 0 4px 16px rgba(0,0,0,0.06)'; e.currentTarget.style.borderColor='#FED7AA' }}
                onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='0 2px 12px rgba(0,0,0,0.05)'; e.currentTarget.style.borderColor='#E5E5EA' }}>
                <div style={{ position:'relative', height:220, overflow:'hidden' }}>
                  <img src={p.img} alt={p.name} style={{ width:'100%', height:'100%', objectFit:'cover', filter:'brightness(0.75) saturate(0.85)', transition:'transform 0.5s' }}
                    onMouseEnter={e => e.target.style.transform='scale(1.06)'}
                    onMouseLeave={e => e.target.style.transform='scale(1)'}/>
                  <div style={{ position:'absolute', inset:0, background:'linear-gradient(to top, rgba(28,25,23,0.7) 0%, transparent 55%)' }}/>
                  <div className="earbud-glow" style={{ position:'absolute', top:14, right:14, width:40, height:40, borderRadius:'50%', background:p.earBg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, border:'2.5px solid white' }}>🎧</div>
                </div>
                <div style={{ padding:'20px 22px 24px' }}>
                  <h3 style={{ color:'#1D1D1F', fontWeight:800, fontSize:17, letterSpacing:'-0.04em', marginBottom:3 }}>{p.name}</h3>
                  <p style={{ color:'#86868B', fontSize:12, fontWeight:600, marginBottom:16, letterSpacing:'0.01em' }}>{p.role}</p>
                  <div style={{ background:p.tipBg, border:`1.5px solid ${p.tipBorder}`, borderRadius:14, padding:'12px 14px' }}>
                    <div style={{ fontSize:10, color:p.tipColor, fontWeight:800, marginBottom:5, textTransform:'uppercase', letterSpacing:'0.08em' }}>🎧 AI Whisper</div>
                    <p style={{ color:'#1D1D1F', fontSize:13, fontWeight:600, lineHeight:1.5 }}>{p.tip}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FINAL CTA — Burnt orange, the payoff
          Scale + heartbeat animations
      ══════════════════════════════════════ */}
      <section style={{ padding:'120px 48px', background:'linear-gradient(135deg,#EA580C 0%,#DC2626 50%,#C2410C 100%)', position:'relative', overflow:'hidden' }}>

        {/* Dot texture on orange */}
        <div style={{ position:'absolute', inset:0, opacity:0.07, backgroundImage:'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize:'24px 24px' }}/>
        {/* Light orbs */}
        <div style={{ position:'absolute', top:'-20%', left:'-10%', width:600, height:600, borderRadius:'50%', background:'rgba(255,255,255,0.06)' }}/>
        <div style={{ position:'absolute', bottom:'-20%', right:'-10%', width:500, height:500, borderRadius:'50%', background:'rgba(0,0,0,0.06)' }}/>

        <div {...reveal('cta')} style={{ position:'relative', maxWidth:760, margin:'0 auto', textAlign:'center', zIndex:2, ...reveal('cta').style }}>

          {/* Earbud badge */}
          <div style={{ display:'inline-flex', alignItems:'center', gap:10, background:'rgba(255,255,255,0.15)', backdropFilter:'blur(12px)', border:'1.5px solid rgba(255,255,255,0.25)', borderRadius:999, padding:'10px 22px', marginBottom:40 }}>
            <div className="earbud-glow heartbeat" style={{ width:32, height:32, borderRadius:'50%', background:'white', display:'flex', alignItems:'center', justifyContent:'center', fontSize:16 }}>🎧</div>
            <span style={{ fontSize:14, color:'rgba(255,255,255,0.9)', fontWeight:700 }}>Powered by Murf Falcon — world's fastest TTS</span>
          </div>

          {/* Headline */}
          <h2 style={{ fontSize:'clamp(44px,6vw,80px)', fontWeight:900, color:'white', lineHeight:1.0, letterSpacing:'-3px', marginBottom:22 }}>
            Never lose a deal<br/>
            <span className="serif" style={{ fontStyle:'italic', fontWeight:300, color:'rgba(255,255,255,0.85)' }}>in that moment again.</span>
          </h2>

          <p style={{ fontSize:20, color:'rgba(255,255,255,0.7)', marginBottom:52, lineHeight:1.7 }}>
            Plug in your earbuds. Start a call. Let VoiceCRM do the rest.
          </p>

          <button onClick={onStart} className="btn-white-cta">
            <div style={{ position:'relative' }}>
              <div style={{ width:12, height:12, borderRadius:'50%', background:'#34C759', boxShadow:'0 0 12px rgba(52,199,89,0.6)' }}/>
              <div style={{ position:'absolute', inset:0, borderRadius:'50%', background:'#34C759', animation:'pulseRing 1.8s ease-out infinite' }}/>
            </div>
            Start Your First Call
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M12 5l7 7-7 7" stroke="#EA580C" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>

          <p style={{ marginTop:32, fontSize:13, color:'rgba(255,255,255,0.3)', fontWeight:500 }}>
            Powered by Murf Falcon TTS · Groq AI · Murf AI Voice Hackathon 2026
          </p>
        </div>
      </section>

    </div>
  )
}