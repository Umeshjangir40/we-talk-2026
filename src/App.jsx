
import { useEffect, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import {
  MessageCircle, ShieldCheck, Zap, Users, Sparkles, ArrowRight,
  Send, X, Search, Heart, Globe2, Smile, ImagePlus, UserRound,
  CheckCircle2, Wifi, WifiOff, LogOut
} from 'lucide-react'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

const quickEmojis = ['😊','😂','❤️','🔥','✨','👋','🥹','😉','🌙','💯']

export default function App() {
  const [screen, setScreen] = useState('home')
  const [gender, setGender] = useState('Prefer not to say')
  const [preference, setPreference] = useState('Any')
  const [status, setStatus] = useState('Checking connection')
  const [busy, setBusy] = useState(false)
  const [user, setUser] = useState(null)
  const [room, setRoom] = useState(null)
  const [partner, setPartner] = useState(null)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [showEmoji, setShowEmoji] = useState(false)
  const [showSafety, setShowSafety] = useState(false)
  const [partnerLeft, setPartnerLeft] = useState(false)
  const bottomRef = useRef(null)
  const channelRef = useRef(null)
  const pollRef = useRef(null)

  const configured = Boolean(supabase)

  useEffect(() => {
    if (!configured) { setStatus('Setup required'); return }
    let alive = true
    supabase.auth.getSession().then(async ({ data }) => {
      let current = data.session?.user
      if (!current) {
        const { data: authData, error: authError } = await supabase.auth.signInAnonymously()
        if (authError) throw authError
        current = authData.user
      }
      if (alive) { setUser(current); setStatus('Connected') }
    }).catch(e => { if (alive) { setStatus('Connection issue'); setError(e.message) } })
    return () => { alive = false }
  }, [configured])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  useEffect(() => () => {
    if (pollRef.current) clearInterval(pollRef.current)
    if (channelRef.current) supabase?.removeChannel(channelRef.current)
  }, [])

  async function startChat() {
    setError('')
    if (!configured) { setError('Pehle Supabase setup complete karna hoga. README file mein simple steps hain.'); return }
    if (!user) { setError('Connection ready nahi hai. Ek baar page refresh karo.'); return }
    setBusy(true)
    setScreen('searching')
    try {
      const { data, error: rpcError } = await supabase.rpc('find_or_create_match', {
        p_gender: gender,
        p_preference: preference
      })
      if (rpcError) throw rpcError
      const result = Array.isArray(data) ? data[0] : data
      if (result?.room_id) {
        await enterRoom(result.room_id, result.partner_id, result.partner_gender)
      } else {
        setStatus('Waiting for a stranger')
        pollRef.current = setInterval(async () => {
          const { data: next, error: nextError } = await supabase.rpc('check_match')
          if (nextError) { setError(nextError.message); clearInterval(pollRef.current); setBusy(false); setScreen('home'); return }
          const found = Array.isArray(next) ? next[0] : next
          if (found?.room_id) {
            clearInterval(pollRef.current)
            await enterRoom(found.room_id, found.partner_id, found.partner_gender)
          }
        }, 2500)
      }
    } catch (e) {
      setError(e.message || 'Could not start matching.')
      setBusy(false)
      setScreen('home')
    }
  }

  async function enterRoom(roomId, partnerId, partnerGender) {
    if (pollRef.current) clearInterval(pollRef.current)
    if (channelRef.current) {
      await supabase.removeChannel(channelRef.current)
      channelRef.current = null
    }

    setPartnerLeft(false)
    setError('')
    setDraft('')
    setRoom(roomId)
    setPartner({ id: partnerId, gender: partnerGender || 'Stranger' })

    const { data, error: readError } = await supabase.from('messages').select('*').eq('room_id', roomId).order('created_at')
    if (readError) setError(readError.message)
    else setMessages(data || [])

    setScreen('chat')
    setBusy(false)

    const channel = supabase.channel(`room-${roomId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `room_id=eq.${roomId}`
      }, payload => {
        setMessages(old => old.some(m => m.id === payload.new.id) ? old : [...old, payload.new])
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'chat_rooms',
        filter: `id=eq.${roomId}`
      }, payload => {
        if (payload.new.active === false) {
          setPartnerLeft(true)
          setStatus('Stranger disconnected')
        }
      })
      .subscribe()

    channelRef.current = channel
  }

  async function sendMessage(e) {
    e?.preventDefault()
    const body = draft.trim()
    if (!body || !room || !user || partnerLeft) return

    setDraft('')
    const { error: sendError } = await supabase.from('messages').insert({
      room_id: room, sender_id: user.id, body
    })
    if (sendError) { setError(sendError.message); setDraft(body) }
  }

  async function leaveChat() {
    if (pollRef.current) clearInterval(pollRef.current)
    if (channelRef.current) {
      await supabase.removeChannel(channelRef.current)
      channelRef.current = null
    }
    if (room) await supabase.rpc('leave_chat', { p_room_id: room })
    setRoom(null)
    setPartner(null)
    setMessages([])
    setPartnerLeft(false)
    setDraft('')
    setBusy(false)
    setScreen('home')
  }

  function addEmoji(emoji) { setDraft(v => v + emoji); setShowEmoji(false) }

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <button className="brand" onClick={() => screen === 'chat' ? leaveChat() : setScreen('home')}>
          <span className="brand-mark"><MessageCircle size={21} strokeWidth={2.5}/></span>
          <span>we<span className="brand-accent">talk</span><small> TALK LIKE NOBODY'S WATCHING</small></span>
        </button>
        <div className="top-right">
          <span className={`connection ${configured && status === 'Connected' ? 'online' : ''}`}>
            {configured && status === 'Connected' ? <Wifi size={14}/> : <WifiOff size={14}/>}
            {configured ? status : 'Setup required'}
          </span>
          <button className="icon-button" aria-label="Safety information" onClick={() => setShowSafety(true)}><ShieldCheck size={19}/></button>
        </div>
      </header>

      {screen === 'home' && <main className="hero-wrap">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse-dot"/> YOUR NEXT CONVERSATION STARTS HERE</div>
          <h1>Meet someone.<br/><span>Feel something</span><i>.</i></h1>
          <p className="hero-sub">No profiles to impress. No pressure to be perfect.<br className="desktop-break"/> Just real conversations with people around the world.</p>
          <div className="setup-card">
            <div className="setup-heading"><div><span className="step-label">YOUR CHAT SETTINGS</span><h3>Who would you like to meet?</h3></div><Sparkles size={20} className="sparkle"/></div>
            <div className="field-label">I identify as</div>
            <div className="choice-row">
              {['Male','Female','Prefer not to say'].map(v => <button key={v} onClick={() => setGender(v)} className={`choice ${gender===v?'selected':''}`}>{v}</button>)}
            </div>
            <div className="field-label second-label">I'd like to meet</div>
            <div className="choice-row">
              {['Any','Men','Women'].map(v => <button key={v} onClick={() => setPreference(v)} className={`choice ${preference===v?'selected':''}`}>{v}</button>)}
            </div>
            <button className="primary-button" onClick={startChat} disabled={busy || !user}>
              <span>{busy ? 'Finding your person...' : 'Start talking'}</span><ArrowRight size={19}/>
            </button>
            {error && <div className="error-note">{error}</div>}
            {!configured && <div className="setup-note"><span>First launch?</span> Connect the free Supabase backend using the included README. Your chat will work once setup is complete.</div>}
            <div className="privacy-line"><ShieldCheck size={14}/> Be respectful. You can leave any chat instantly.</div>
          </div>
          <div className="hero-stats"><div><strong>01</strong><span>Pick your vibe</span></div><div className="stat-divider"/><div><strong>02</strong><span>Meet a stranger</span></div><div className="stat-divider"/><div><strong>03</strong><span>Just talk</span></div></div>
        </div>
        <div className="hero-art">
          <div className="orbit orbit-a"/><div className="orbit orbit-b"/>
          <div className="glow-core"><div className="core-icon"><MessageCircle size={58}/><span className="core-spark">✦</span></div></div>
          <div className="float-card float-top"><span className="avatar avatar-purple">A</span><div><b>Alex, 24</b><small>Just joined the chat</small></div><span className="live-dot"/></div>
          <div className="float-card float-bottom"><span className="avatar avatar-pink">J</span><div><b>Jamie, somewhere</b><small>“Hey! How's your day?”</small></div><span className="tiny-heart">♥</span></div>
          <div className="art-caption"><Globe2 size={15}/> A little less scrolling. A little more connecting.</div>
        </div>
      </main>}

      {screen === 'searching' && <main className="center-screen">
        <div className="search-orb"><Search size={34}/><span/></div>
        <div className="eyebrow"><span className="pulse-dot"/> MATCHING IN PROGRESS</div>
        <h2>Finding your <span>person</span>...</h2>
        <p>We're looking for someone new to talk to.</p>
        {error && <div className="error-note">{error}</div>}
        <button className="secondary-button" onClick={leaveChat}><X size={17}/> Cancel search</button>
      </main>}

      {screen === 'chat' && <main className="chat-layout">
        <section className="chat-panel">
          <div className="chat-head">
            <div className="chat-person"><span className="avatar avatar-purple"><UserRound size={20}/></span><div><b>Stranger</b><small>
              {partnerLeft
                ? 'Disconnected · Stranger left the chat'
                : <><span className="live-dot"/> Connected · Say hello!</>}
            </small></div></div>
            <button className="leave-button" onClick={leaveChat}><LogOut size={16}/> Leave chat</button>
          </div>
          {partnerLeft && <div className="chat-error">Stranger has left the chat. You can leave this room now.</div>}
          <div className="chat-messages">
            <div className="chat-welcome"><span className="welcome-icon"><Sparkles size={18}/></span><b>You're connected!</b><p>Say hi and let the conversation flow.</p></div>
            {messages.map(m => <div key={m.id} className={`message-row ${m.sender_id===user?.id?'mine':'theirs'}`}><div className="message-bubble">{m.body}<small>{new Date(m.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</small></div></div>)}
            <div ref={bottomRef}/>
          </div>
          <form className="composer" onSubmit={sendMessage}>
            <button type="button" className="composer-icon" title="Emoji" onClick={() => setShowEmoji(!showEmoji)} disabled={partnerLeft}><Smile size={20}/></button>
            <input value={draft} onChange={e=>setDraft(e.target.value)} placeholder={partnerLeft ? 'Stranger disconnected' : 'Write a message...'} maxLength={2000} disabled={partnerLeft}/>
            <button className="send-button" type="submit" disabled={!draft.trim() || partnerLeft}><Send size={18}/></button>
            {showEmoji && !partnerLeft && <div className="emoji-pop">{quickEmojis.map(e=><button type="button" key={e} onClick={()=>addEmoji(e)}>{e}</button>)}</div>}
          </form>
          {error && <div className="chat-error">{error}</div>}
        </section>
        <aside className="chat-aside"><div className="aside-icon"><ShieldCheck size={24}/></div><h3>Your space.<br/><span>Your rules.</span></h3><p>Keep personal details private. If a conversation doesn't feel right, leave at any time.</p><button onClick={()=>setShowSafety(true)}>Safety tips <ArrowRight size={15}/></button></aside>
      </main>}

      <footer className="footer"><span>© 2026 We Talk</span><span>Made for meaningful moments <Heart size={12}/></span><span>Text chat only · No calls</span></footer>

      {showSafety && <div className="modal-backdrop" onClick={()=>setShowSafety(false)}><div className="safety-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowSafety(false)}><X size={18}/></button><div className="safety-icon"><ShieldCheck size={26}/></div><h2>Keep it kind. Keep it safe.</h2><p>A few simple ways to make every conversation better:</p><ul><li>Never share passwords, financial details, or your home address.</li><li>Be respectful. Harassment and hate have no place here.</li><li>Leave the conversation whenever you feel uncomfortable.</li><li>Only share photos you're comfortable sharing with a stranger.</li></ul><button className="primary-button" onClick={()=>setShowSafety(false)}>Got it <CheckCircle2 size={18}/></button></div></div>}
    </div>
  )
}
