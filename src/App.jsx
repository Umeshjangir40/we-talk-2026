import { useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { MessageCircle, ShieldCheck, Sparkles, ArrowRight, Send, X, Search, Heart, Smile, ImagePlus, UserRound, CheckCircle2, Wifi, WifiOff, LogOut, Pencil, Camera } from 'lucide-react'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = url && key ? createClient(url, key) : null
const emojiGroups = {
  Smileys: '😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😝 😜 🤪 🤨 🧐 🤓 😎 🥸 🤩 🥳 😏 😒 😞 😔 😟 😕 🙁 ☹️ 😣 😖 😫 😩 🥺 😢 😭 😤 😠 😡 🤬 🤯 😳 🥵 🥶 😱 😨 😰 😥 😓 🤗 🤔 🫣 🤭 🫢 🫡 🤫 🤥 😶 😐 😑 😬 🙄 😮‍💨 😴 🤤 😪 😵 🤐 🥴 🤢 🤮 🤧 😷 🤒 🤕',
  Hearts: '❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❤️‍🔥 ❤️‍🩹 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟',
  Hands: '👋 🤚 🖐️ ✋ 🖖 👌 🤌 🤏 ✌️ 🤞 🫰 🤟 🤘 🤙 👈 👉 👆 🖕 👇 ☝️ 👍 👎 ✊ 👊 🤛 🤜 👏 🙌 👐 🤲 🤝 🙏 💪',
  Nature: '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🦄 🐝 🦋 🐢 🐬 🐳 🌸 🌹 🌻 🌼 🌷 🌈 ☀️ 🌙 ⭐ ✨ 🔥 💧 🍀',
  Food: '🍎 🍊 🍋 🍉 🍇 🍓 🫐 🍒 🍑 🥭 🍍 🥥 🥑 🍆 🥕 🌽 🌶️ 🍕 🍔 🍟 🌭 🍿 🧂 🍩 🍪 🎂 🍰 🧁 🍫 🍬 ☕ 🧋 🥤',
  Fun: '⚽ 🏀 🏈 ⚾ 🎾 🏐 🎮 🎯 🎲 🎸 🎧 🎤 🎬 🏆 🥇 🚗 ✈️ 🚀 🎉 🎊 🎁 🎈 💯 🔥'
}
const imagePrefix = '::WE_TALK_IMAGE::'

export default function App() {
  const [screen, setScreen] = useState('home')
  const [gender, setGender] = useState('Prefer not to say')
  const [preference, setPreference] = useState('Any')
  const [displayName, setDisplayName] = useState('')
  const [age, setAge] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [status, setStatus] = useState('Checking connection')
  const [busy, setBusy] = useState(false)
  const [user, setUser] = useState(null)
  const [room, setRoom] = useState(null)
  const [partner, setPartner] = useState(null)
  const [messages, setMessages] = useState([])
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [partnerLeft, setPartnerLeft] = useState(false)
  const [showEmoji, setShowEmoji] = useState(false)
  const [emojiTab, setEmojiTab] = useState('Smileys')
  const [showSafety, setShowSafety] = useState(false)
  const [uploading, setUploading] = useState(false)
  const bottomRef = useRef(null)
  const channelRef = useRef(null)
  const pollRef = useRef(null)
  const photoRef = useRef(null)
  const configured = Boolean(supabase)
  const emojis = useMemo(() => emojiGroups[emojiTab].split(' '), [emojiTab])

  useEffect(() => {
    if (!configured) { setStatus('Setup required'); return }
    let alive = true
    ;(async () => {
      const { data: sessionData } = await supabase.auth.getSession()
      let current = sessionData.session?.user
      if (!current) {
        const { data, error: authError } = await supabase.auth.signInAnonymously()
        if (authError) throw authError
        current = data.user
      }
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', current.id).maybeSingle()
      if (alive) {
        setUser(current)
        if (profile) { setDisplayName(profile.display_name || ''); setAge(String(profile.age || '')); setAvatarUrl(profile.avatar_url || '') }
        setStatus('Connected')
      }
    })().catch(e => { if (alive) { setStatus('Connection issue'); setError(e.message) } })
    return () => { alive = false }
  }, [configured])

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])
  useEffect(() => () => { if (pollRef.current) clearInterval(pollRef.current); if (channelRef.current) supabase?.removeChannel(channelRef.current) }, [])

  async function saveProfile() {
    const cleanName = displayName.trim()
    const numericAge = Number(age)
    if (!cleanName || cleanName.length > 24) throw new Error('Apna naam 1 se 24 characters mein likho.')
    if (!/^\d{2}$/.test(age) || numericAge < 18 || numericAge > 99) throw new Error('Age 18 se 99 ke beech numbers mein likho.')
    const { error: saveError } = await supabase.from('profiles').upsert({ id: user.id, display_name: cleanName, age: numericAge, avatar_url: avatarUrl || null }, { onConflict: 'id' })
    if (saveError) throw saveError
  }

  async function uploadFile(file, kind) {
    if (!file || !user) return null
    if (!file.type.startsWith('image/')) throw new Error('Sirf image file upload kar sakte ho.')
    if (file.size > 5 * 1024 * 1024) throw new Error('Photo 5 MB se chhoti honi chahiye.')
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
    const path = `${user.id}/${kind}-${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
    const { error: uploadError } = await supabase.storage.from('chat-photos').upload(path, file, { contentType: file.type, upsert: false })
    if (uploadError) throw uploadError
    return supabase.storage.from('chat-photos').getPublicUrl(path).data.publicUrl
  }

  async function chooseAvatar(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setUploading(true); setError('')
      const uploaded = await uploadFile(file, 'avatar')
      setAvatarUrl(uploaded)
    } catch (err) { setError(err.message) } finally { setUploading(false) }
  }

  async function startChat() {
    setError('')
    if (!configured || !user) { setError('Supabase connection ready hone do, phir chat start hogi.'); return }
    setBusy(true)
    try {
      await saveProfile()
      setScreen('searching')
      const { data, error: rpcError } = await supabase.rpc('find_or_create_match', { p_gender: gender, p_preference: preference, p_display_name: displayName.trim(), p_age: Number(age) })
      if (rpcError) throw rpcError
      const found = Array.isArray(data) ? data[0] : data
      if (found?.room_id) await enterRoom(found)
      else {
        setStatus('Waiting for a stranger')
        pollRef.current = setInterval(async () => {
          const { data: next, error: nextError } = await supabase.rpc('check_match')
          if (nextError) { setError(nextError.message); clearInterval(pollRef.current); setBusy(false); setScreen('home'); return }
          const match = Array.isArray(next) ? next[0] : next
          if (match?.room_id) { clearInterval(pollRef.current); await enterRoom(match) }
        }, 2500)
      }
    } catch (err) { setError(err.message || 'Chat start nahi ho payi.'); setBusy(false); setScreen('home') }
  }

  async function enterRoom(match) {
    if (pollRef.current) clearInterval(pollRef.current)
    setRoom(match.room_id)
    setPartner({ id: match.partner_id, name: match.partner_name || 'Stranger', age: match.partner_age || null, avatar: match.partner_avatar || '' })
    setPartnerLeft(false); setMessages([]); setDraft(''); setShowEmoji(false); setError('')
    const { data, error: readError } = await supabase.from('messages').select('*').eq('room_id', match.room_id).order('created_at')
    if (readError) setError(readError.message); else setMessages(data || [])
    setScreen('chat'); setBusy(false)
    const channel = supabase.channel(`room-${match.room_id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${match.room_id}` }, payload => setMessages(old => old.some(m => m.id === payload.new.id) ? old : [...old, payload.new]))
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chat_rooms', filter: `id=eq.${match.room_id}` }, payload => { if (payload.new?.active === false) setPartnerLeft(true) })
      .subscribe()
    channelRef.current = channel
  }

  async function sendBody(body) {
    if (!body || !room || !user || partnerLeft) return
    const { error: sendError } = await supabase.from('messages').insert({ room_id: room, sender_id: user.id, body })
    if (sendError) throw sendError
  }
  async function sendMessage(e) {
    e?.preventDefault(); const body = draft.trim(); if (!body) return
    setDraft('')
    try { await sendBody(body) } catch (err) { setError(err.message); setDraft(body) }
  }
  async function sendPhoto(e) {
    const file = e.target.files?.[0]; e.target.value = ''; if (!file) return
    try { setUploading(true); setError(''); const photoUrl = await uploadFile(file, 'chat'); await sendBody(imagePrefix + photoUrl) }
    catch (err) { setError(err.message) } finally { setUploading(false) }
  }
  async function leaveChat() {
    if (pollRef.current) clearInterval(pollRef.current)
    if (channelRef.current) { await supabase.removeChannel(channelRef.current); channelRef.current = null }
    if (room) await supabase.rpc('leave_chat', { p_room_id: room })
    setRoom(null); setPartner(null); setMessages([]); setPartnerLeft(false); setBusy(false); setScreen('home')
  }
  function addEmoji(emoji) { setDraft(v => v + emoji) }

  return <div className="app-shell">
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar">
      <button className="brand" onClick={() => screen === 'chat' ? leaveChat() : setScreen('home')}><span className="brand-mark"><MessageCircle size={21}/></span><span>we<span className="brand-accent">talk</span><small> TALK LIKE NOBODY'S WATCHING</small></span></button>
      <div className="top-right"><span className={`connection ${configured && status === 'Connected' ? 'online' : ''}`}>{configured && status === 'Connected' ? <Wifi size={14}/> : <WifiOff size={14}/>} {configured ? status : 'Setup required'}</span><button className="icon-button" onClick={() => setShowSafety(true)} aria-label="Safety"><ShieldCheck size={19}/></button></div>
    </header>

    {screen === 'home' && <main className="hero-wrap">
      <div className="hero-copy"><div className="eyebrow"><span className="pulse-dot"/> YOUR NEXT CONVERSATION STARTS HERE</div><h1>Meet someone.<br/><span>Feel something</span><i>.</i></h1><p className="hero-sub">No profiles to impress. No pressure to be perfect.<br className="desktop-break"/> Just real conversations with people around the world.</p>
        <div className="setup-card">
          <div className="setup-heading"><div><span className="step-label">YOUR CHAT PROFILE</span><h3>Let's get you ready to talk</h3></div><Sparkles size={20} className="sparkle"/></div>
          <div className="profile-edit-row"><button className="profile-photo-button" onClick={() => photoRef.current?.click()}>{avatarUrl ? <img src={avatarUrl} alt="Your profile"/> : <Camera size={24}/>}<span><Pencil size={12}/></span></button><div><b>Your profile photo</b><small>{uploading ? 'Uploading…' : 'Optional · JPG, PNG up to 5 MB'}</small></div><input ref={photoRef} hidden type="file" accept="image/*" onChange={chooseAvatar}/></div>
          <label className="field-label" htmlFor="displayName">Your display name</label><input id="displayName" className="profile-input" value={displayName} onChange={e=>setDisplayName(e.target.value.slice(0,24))} placeholder="Enter a name or nickname" maxLength={24}/>
          <label className="field-label second-label" htmlFor="age">Your age (18+)</label><input id="age" className="profile-input age-input" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={2} value={age} onChange={e=>setAge(e.target.value.replace(/\D/g,'').slice(0,2))} placeholder="e.g. 25"/>
          <div className="field-label second-label">I identify as</div><div className="choice-row">{['Male','Female','Prefer not to say'].map(v=><button key={v} onClick={()=>setGender(v)} className={`choice ${gender===v?'selected':''}`}>{v}</button>)}</div>
          <div className="field-label second-label">I'd like to meet</div><div className="choice-row">{['Any','Men','Women'].map(v=><button key={v} onClick={()=>setPreference(v)} className={`choice ${preference===v?'selected':''}`}>{v}</button>)}</div>
          <button className="primary-button" onClick={startChat} disabled={busy || !user || uploading}><span>{busy ? 'Finding your person...' : 'Start talking'}</span><ArrowRight size={19}/></button>
          {error && <div className="error-note">{error}</div>}{!configured && <div className="setup-note"><span>Setup required:</span> Supabase environment variables add karo.</div>}
          <div className="privacy-line"><ShieldCheck size={14}/> Only adults 18+ · Your exact age is shown to your chat partner.</div>
        </div>
      </div>
      <div className="hero-art"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="glow-core"><div className="core-icon"><MessageCircle size={58}/><span className="core-spark">✦</span></div></div><div className="float-card float-top"><span className="avatar avatar-purple">A</span><div><b>Alex, 24</b><small>Just joined the chat</small></div><span className="live-dot"/></div><div className="float-card float-bottom"><span className="avatar avatar-pink">J</span><div><b>Jamie, 28</b><small>“Hey! How's your day?”</small></div><span className="tiny-heart">♥</span></div><div className="art-caption">A little less scrolling. A little more connecting.</div></div>
    </main>}

    {screen === 'searching' && <main className="center-screen"><div className="search-orb"><Search size={34}/><span/></div><div className="eyebrow"><span className="pulse-dot"/> MATCHING IN PROGRESS</div><h2>Finding your <span>person</span>...</h2><p>We're looking for someone new to talk to.</p>{error && <div className="error-note">{error}</div>}<button className="secondary-button" onClick={leaveChat}><X size={17}/> Cancel search</button></main>}

    {screen === 'chat' && <main className="chat-layout"><section className="chat-panel">
      <div className="chat-head"><div className="chat-person">{partner?.avatar ? <img className="chat-avatar" src={partner.avatar} alt=""/> : <span className="avatar avatar-purple"><UserRound size={20}/></span>}<div><b>{partner?.name || 'Stranger'}{partner?.age ? ` · ${partner.age}` : ''}</b><small>{partnerLeft ? 'Disconnected' : <><span className="live-dot"/> Connected · Say hello!</>}</small></div></div><button className="leave-button" onClick={leaveChat}><LogOut size={16}/> Leave chat</button></div>
      <div className="chat-messages">
        {partnerLeft && <div className="chat-ended"><div className="ended-symbol"><X size={28}/></div><h2>Stranger Left the Chat</h2><p>Chat Ended</p><button className="primary-button" onClick={leaveChat}>Find someone new <ArrowRight size={18}/></button></div>}
        {!partnerLeft && messages.map(m => <div key={m.id} className={`message-row ${m.sender_id===user?.id?'mine':'theirs'}`}><div className="message-bubble">{m.body?.startsWith(imagePrefix) ? <a href={m.body.slice(imagePrefix.length)} target="_blank" rel="noreferrer"><img className="chat-photo" src={m.body.slice(imagePrefix.length)} alt="Shared photo"/></a> : m.body}<small>{new Date(m.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</small></div></div>)}
        <div ref={bottomRef}/>
      </div>
      {!partnerLeft && <form className="composer" onSubmit={sendMessage}>
        <button type="button" className="composer-icon" title="Choose emoji" onClick={() => setShowEmoji(v=>!v)}><Smile size={21}/></button>
        <button type="button" className="composer-icon" title="Send photo" onClick={() => document.getElementById('chatPhotoInput')?.click()} disabled={uploading}><ImagePlus size={21}/></button>
        <input id="chatPhotoInput" hidden type="file" accept="image/*" onChange={sendPhoto}/>
        <input value={draft} onChange={e=>setDraft(e.target.value)} placeholder={uploading ? 'Uploading photo…' : 'Write a message...'} maxLength={2000}/>
        <button className="send-button" type="submit" disabled={!draft.trim() || uploading}><Send size={18}/></button>
        {showEmoji && <div className="emoji-pop emoji-picker"><div className="emoji-tabs">{Object.keys(emojiGroups).map(tab=><button type="button" className={emojiTab===tab?'active':''} key={tab} onClick={()=>setEmojiTab(tab)}>{tab}</button>)}</div><div className="emoji-grid">{emojis.map((em,i)=><button type="button" key={`${emojiTab}-${i}`} onClick={()=>addEmoji(em)}>{em}</button>)}</div></div>}
      </form>}
      {error && <div className="chat-error">{error}</div>}
    </section><aside className="chat-aside"><div className="aside-icon"><ShieldCheck size={24}/></div><h3>Your space.<br/><span>Your rules.</span></h3><p>Keep personal details private. Only share photos you're comfortable sharing. Leave any chat instantly.</p><button onClick={()=>setShowSafety(true)}>Safety tips <ArrowRight size={15}/></button></aside></main>}

    <footer className="footer"><span>© 2026 We Talk</span><span>Made for meaningful moments <Heart size={12}/></span><span>Text chat only · No calls</span></footer>
    {showSafety && <div className="modal-backdrop" onClick={()=>setShowSafety(false)}><div className="safety-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowSafety(false)}><X size={18}/></button><div className="safety-icon"><ShieldCheck size={26}/></div><h2>Keep it kind. Keep it safe.</h2><p>We Talk is intended for adults aged 18 and over.</p><ul><li>Age is self-declared and is not identity-verified.</li><li>Never share passwords, financial details, or your home address.</li><li>Only share photos you're comfortable sharing with a stranger.</li><li>Leave the conversation whenever you feel uncomfortable.</li></ul><button className="primary-button" onClick={()=>setShowSafety(false)}>Got it <CheckCircle2 size={18}/></button></div></div>}
  </div>
}
