import { useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { MessageCircle, ShieldCheck, Sparkles, ArrowRight, Send, X, Search, Heart, Smile, ImagePlus, UserRound, CheckCircle2, Wifi, WifiOff, LogOut, Pencil, Camera, MoreVertical, Flag, Ban, Mail } from 'lucide-react'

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
  const [avatarPath, setAvatarPath] = useState('')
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
  const [showPrivacyNotice, setShowPrivacyNotice] = useState(false)
  const [privacyAccepted, setPrivacyAccepted] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [reportSubmitted, setReportSubmitted] = useState(false)
  const [uploading, setUploading] = useState(false)
  const bottomRef = useRef(null)
  const channelRef = useRef(null)
  const pollRef = useRef(null)
  const photoRef = useRef(null)
  const autoMatchRef = useRef(false)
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
        if (profile) {
          setDisplayName(profile.display_name || '')
          setAge(String(profile.age || ''))
          if (profile.avatar_url) {
            setAvatarPath(profile.avatar_url)
            const { data: avatar } = await supabase.storage.from('chat-photos').createSignedUrl(profile.avatar_url, 60 * 60)
            if (alive) setAvatarUrl(avatar?.signedUrl || '')
          }
        }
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
    const { error: saveError } = await supabase.from('profiles').upsert({ id: user.id, display_name: cleanName, age: numericAge, avatar_url: avatarPath || null }, { onConflict: 'id' })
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
    return path
  }

  async function chooseAvatar(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      setUploading(true); setError('')
      const uploadedPath = await uploadFile(file, 'avatar')
      const { data: signed } = await supabase.storage.from('chat-photos').createSignedUrl(uploadedPath, 60 * 60)
      const { error: saveError } = await supabase.from('profiles').upsert({
        id: user.id, display_name: displayName.trim() || 'Guest',
        age: Number(age) || 18, avatar_url: uploadedPath
      }, { onConflict: 'id' })
      if (saveError) throw saveError
      setAvatarPath(uploadedPath)
      setAvatarUrl(signed?.signedUrl || '')
    } catch (err) { setError(err.message) } finally { setUploading(false) }
  }

  async function removeAvatar() {
    if (!user || !avatarUrl) return
    try {
      setUploading(true); setError('')
      const { data: profile } = await supabase.from('profiles').select('avatar_url').eq('id', user.id).maybeSingle()
      if (profile?.avatar_url) {
        const { error: removeError } = await supabase.storage.from('chat-photos').remove([profile.avatar_url])
        if (removeError) throw removeError
      }
      const { error: saveError } = await supabase.from('profiles').update({ avatar_url: null }).eq('id', user.id)
      if (saveError) throw saveError
      setAvatarUrl(''); setAvatarPath('')
    } catch (err) { setError(err.message) } finally { setUploading(false) }
  }

  async function beginMatching(isAutomatic = false, oldRoom = null) {
    if (!configured || !user) { setError('Supabase connection ready hone do, phir chat start hogi.'); return }
    setError('')
    setBusy(true)
    try {
      if (isAutomatic) {
        if (channelRef.current) { await supabase.removeChannel(channelRef.current); channelRef.current = null }
        const roomToClose = oldRoom || room
        if (roomToClose) await supabase.rpc('leave_chat', { p_room_id: roomToClose })
        setRoom(null); setPartner(null); setMessages([]); setPartnerLeft(false)
      }
      await saveProfile()
      setScreen('searching')
      const { data, error: rpcError } = await supabase.rpc('find_or_create_match', {
        p_gender: gender, p_preference: preference,
        p_display_name: displayName.trim(), p_age: Number(age)
      })
      if (rpcError) throw rpcError
      const found = Array.isArray(data) ? data[0] : data
      if (found?.room_id) await enterRoom(found)
      else {
        setStatus('Waiting for a stranger')
        if (pollRef.current) clearInterval(pollRef.current)
        pollRef.current = setInterval(async () => {
          const { data: next, error: nextError } = await supabase.rpc('check_match')
          if (nextError) { setError(nextError.message); return }
          const match = Array.isArray(next) ? next[0] : next
          if (match?.room_id) {
            clearInterval(pollRef.current); pollRef.current = null
            await enterRoom(match)
          }
        }, 2500)
      }
    } catch (err) {
      setError(err.message || 'Chat start nahi ho payi.')
      setBusy(false)
      if (!isAutomatic) setScreen('home')
      else setScreen('searching')
    }
  }

  async function startChat() {
    if (!privacyAccepted) { setShowPrivacyNotice(true); return }
    await beginMatching(false)
  }

  async function acceptPrivacyAndStart() {
    setPrivacyAccepted(true)
    setShowPrivacyNotice(false)
    await beginMatching(false)
  }

  function handlePartnerDisconnect(disconnectedRoom) {
    // Do not start another match automatically. Let the user choose Reconnect.
    if (autoMatchRef.current) return
    autoMatchRef.current = true
    setPartnerLeft(true)
    setBusy(false)
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
  }

  async function reconnectChat() {
    if (!partnerLeft || busy) return
    await beginMatching(true, room)
  }

  async function enterRoom(match) {
    autoMatchRef.current = false
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
    setRoom(match.room_id)
    let partnerAvatar = ''
    if (match.partner_avatar) {
      const { data: signed } = await supabase.storage.from('chat-photos').createSignedUrl(match.partner_avatar, 60 * 60)
      partnerAvatar = signed?.signedUrl || ''
    }
    setPartner({ id: match.partner_id, name: match.partner_name || 'Stranger', age: match.partner_age || null, avatar: partnerAvatar })
    setPartnerLeft(false); setMessages([]); setDraft(''); setShowEmoji(false); setError('')
    const { data, error: readError } = await supabase.from('messages').select('*').eq('room_id', match.room_id).order('created_at')
    if (readError) setError(readError.message)
    else {
      const hydrated = await Promise.all((data || []).map(async message => {
        if (!message.body?.startsWith(imagePrefix)) return message
        const path = message.body.slice(imagePrefix.length)
        const { data: signed } = await supabase.storage.from('chat-photos').createSignedUrl(path, 60 * 60)
        return { ...message, displayPhotoUrl: signed?.signedUrl || '' }
      }))
      setMessages(hydrated)
    }
    setScreen('chat'); setBusy(false)
    const channel = supabase.channel(`room-${match.room_id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `room_id=eq.${match.room_id}` }, async payload => {
        const incoming = payload.new
        let hydrated = incoming
        if (incoming.body?.startsWith(imagePrefix)) {
          const { data: signed } = await supabase.storage.from('chat-photos').createSignedUrl(incoming.body.slice(imagePrefix.length), 60 * 60)
          hydrated = { ...incoming, displayPhotoUrl: signed?.signedUrl || '' }
        }
        setMessages(old => old.some(m => m.id === hydrated.id) ? old : [...old, hydrated])
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'chat_rooms', filter: `id=eq.${match.room_id}` }, payload => {
        if (payload.new?.active === false) handlePartnerDisconnect(match.room_id)
      })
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
    try { setUploading(true); setError(''); const photoPath = await uploadFile(file, 'chat'); await sendBody(imagePrefix + photoPath) }
    catch (err) { setError(err.message) } finally { setUploading(false) }
  }
  async function reportPartner() {
    setShowUserMenu(false)
    if (!user || !partner?.id || !room) return
    const reason = window.prompt('Why are you reporting this user? (Please keep it brief)')
    if (reason === null) return
    const cleanReason = reason.trim()
    if (!cleanReason) { setError('Please enter a reason for the report.'); return }
    try {
      const { error: reportError } = await supabase.from('user_reports').insert({
        reporter_id: user.id, reported_user_id: partner.id, room_id: room, reason: cleanReason.slice(0, 500)
      })
      if (reportError) throw reportError
      setReportSubmitted(true)
      setError('Report submitted. Thank you for helping keep We Talk safe.')
    } catch (err) { setReportSubmitted(false); setError(err.message || 'Could not submit report.') }
  }

  async function blockPartner() {
    setShowUserMenu(false)
    if (!user || !partner?.id) return
    const confirmed = window.confirm(`Block ${partner.name || 'this user'}? You will leave this chat and should not be matched with them again.`)
    if (!confirmed) return
    try {
      const { error: blockError } = await supabase.from('user_blocks').insert({ blocker_id: user.id, blocked_user_id: partner.id })
      if (blockError && blockError.code !== '23505') throw blockError
      await leaveChat()
      setError('User blocked. You will not be matched with this person again.')
    } catch (err) { setError(err.message || 'Could not block this user.') }
  }

  async function leaveChat() {
    if (pollRef.current) clearInterval(pollRef.current)
    if (channelRef.current) { await supabase.removeChannel(channelRef.current); channelRef.current = null }
    await supabase.rpc('leave_chat', { p_room_id: room })
    setRoom(null); setPartner(null); setMessages([]); setPartnerLeft(false); setBusy(false); setScreen('home')
  }
  function addEmoji(emoji) { setDraft(v => v + emoji) }

  return <div className="app-shell">
    <style>{`
      @media (max-width: 600px) {
        .hero-art { height: 500px !important; min-height: 500px !important; position: relative !important; margin-top: 0 !important; margin-bottom: 18px !important; }
        .hero-art .love-lust-banner { position: absolute !important; top: 0 !important; left: 0 !important; right: 0 !important; transform: none !important; margin: 0 !important; }
        .hero-art .float-top { top: 34% !important; right: 3% !important; left: auto !important; transform: none !important; z-index: 5 !important; }
        .hero-art .float-bottom { bottom: 23% !important; left: 3% !important; right: auto !important; z-index: 5 !important; }
        .hero-art .india-connect-note { bottom: 2% !important; left: 50% !important; transform: translateX(-50%) !important; width: calc(100% - 28px) !important; max-width: none !important; box-sizing: border-box !important; padding: 9px 10px !important; z-index: 6 !important; }
        .hero-art .india-connect-note > div:first-child { font-size: 14px !important; line-height: 1.35 !important; }
        .hero-art .india-connect-note > div:last-child { font-size: 9px !important; line-height: 1.4 !important; }
        .hero-art .art-caption { display: none !important; }
      }
    `}</style>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    <header className="topbar">
      <button className="brand" onClick={() => screen === 'chat' ? leaveChat() : setScreen('home')}><span className="brand-mark"><MessageCircle size={21}/></span><span>we<span className="brand-accent">talk</span><small style={{display:"block",fontSize:9,letterSpacing:"2px",lineHeight:1.35,marginTop:4,whiteSpace:"nowrap",opacity:0.78}}>TALK LIKE NOBODY'S WATCHING</small></span></button>
      <div className="top-right"><a href="mailto:support.wetalk@gmail.com" className="support-link" style={{display:"inline-flex",alignItems:"center",gap:6,color:"inherit",textDecoration:"none",fontSize:13,fontWeight:650,whiteSpace:"nowrap"}}><Mail size={15}/> Support</a><span className={`connection ${configured && status === 'Connected' ? 'online' : ''}`}>{configured && status === 'Connected' ? <Wifi size={14}/> : <WifiOff size={14}/>} {configured ? status : 'Setup required'}</span><button className="icon-button" onClick={() => setShowSafety(true)} aria-label="Safety"><ShieldCheck size={19}/></button></div>
    </header>

    {screen === 'home' && <main className="hero-wrap">
      <div className="hero-copy"><div className="eyebrow"><span className="pulse-dot"/> YOUR NEXT CONVERSATION STARTS HERE</div><h1>Meet someone.<br/><span>Feel something</span><i>.</i></h1><p className="hero-sub">No profiles to impress. No pressure to be perfect.<br className="desktop-break"/> Just real conversations with people around the world.</p>
        <div className="setup-card">
          <div className="setup-heading"><div><span className="step-label">YOUR CHAT PROFILE</span><h3>Let's get you ready to talk</h3></div><Sparkles size={20} className="sparkle"/></div>
          <div className="profile-edit-row"><button className="profile-photo-button" onClick={() => photoRef.current?.click()} disabled={uploading}>{avatarUrl ? <img src={avatarUrl} alt="Your profile"/> : <Camera size={24}/>}<span><Pencil size={12}/></span></button><div><b>Your profile photo</b><small>{uploading ? 'Uploading…' : 'Optional · JPG, PNG up to 5 MB'}</small>{avatarUrl && <button type="button" className="remove-photo-button" onClick={removeAvatar} disabled={uploading} style={{display:'block',marginTop:6,padding:0,border:0,background:'transparent',color:'#d45b70',fontSize:12,fontWeight:700,cursor:'pointer'}}>Remove photo</button>}</div><input ref={photoRef} hidden type="file" accept="image/*" onChange={chooseAvatar}/></div>
          <label className="field-label" htmlFor="displayName">Your display name</label><input id="displayName" className="profile-input" value={displayName} onChange={e=>setDisplayName(e.target.value.slice(0,24))} placeholder="Enter a name or nickname" maxLength={24}/>
          <label className="field-label second-label" htmlFor="age">Your age (18+)</label><input id="age" className="profile-input age-input" type="text" inputMode="numeric" pattern="[0-9]*" maxLength={2} value={age} onChange={e=>setAge(e.target.value.replace(/\D/g,'').slice(0,2))} placeholder="e.g. 25"/>
          <div className="field-label second-label">I'm</div><div className="choice-row">{['Male','Female','Prefer not to say'].map(v=><button key={v} onClick={()=>setGender(v)} className={`choice ${gender===v?'selected':''}`}>{v}</button>)}</div>
          <div className="field-label second-label">I'm looking for</div><div className="choice-row">{['Women','Men','Any'].map(v=><button key={v} onClick={()=>setPreference(v)} className={`choice ${preference===v?'selected':''}`}>{v}</button>)}</div>
          <button className="primary-button" onClick={startChat} disabled={busy || !user || uploading}><span>{busy ? 'Finding your person...' : 'Start talking'}</span><ArrowRight size={19}/></button>
          {error && <div className="error-note">{error}</div>}{!configured && <div className="setup-note"><span>Setup required:</span> Supabase environment variables add karo.</div>}
          <div className="privacy-line"><ShieldCheck size={14}/> Only adults 18+ · Your exact age is shown to your chat partner.</div>
        </div>
      </div>
      <div className="hero-art"><div className="love-lust-banner"><div className="love-lust-title">LOVE <span>✦</span> LUST</div><div className="love-lust-tagline">Strangers Today. Stories Tonight.</div><div className="love-lust-subtitle">No Names. No Judgement. Just Real Connections.</div></div><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="glow-core"><div className="core-icon"><MessageCircle size={58}/><span className="core-spark">✦</span></div></div><div className="float-card float-top" style={{transform:"translate(10px, 0px)"}}><span className="avatar avatar-purple">A</span><div><b>Alex, 24</b><small>Just joined the chat</small></div><span className="live-dot"/></div><div className="float-card float-bottom"><span className="avatar avatar-pink">J</span><div><b>Jamie, 28</b><small>“Hey! How's your day?”</small></div><span className="tiny-heart">♥</span></div><div className="india-connect-note" style={{position:"absolute",left:"50%",bottom:"1.5%",transform:"translateX(-50%)",width:"max-content",maxWidth:"92%",textAlign:"center",zIndex:4,padding:"10px 18px",borderRadius:16,background:"rgba(16, 13, 34, .72)",border:"1px solid rgba(255,255,255,.12)",boxShadow:"0 8px 28px rgba(0,0,0,.22)",backdropFilter:"blur(10px)"}}><div style={{fontSize:15,fontWeight:800,letterSpacing:".2px",color:"#fff"}}>Connect with Indian Friends <span aria-label="Indian flag" style={{display:"inline-flex",flexDirection:"column",verticalAlign:"middle",width:20,height:14,marginLeft:5,borderRadius:2,overflow:"hidden",boxShadow:"0 0 0 1px rgba(255,255,255,.35)"}}><span style={{height:"33.33%",background:"#FF9933"}}/><span style={{height:"33.33%",background:"#fff",display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{width:5,height:5,border:"1px solid #000080",borderRadius:"50%"}}/></span><span style={{height:"33.33%",background:"#138808"}}/></span></div><div style={{fontSize:10,letterSpacing:".7px",marginTop:4,color:"rgba(255,255,255,.72)"}}>MEET NEW PEOPLE · SHARE STORIES · MAKE FRIENDS</div></div><div className="art-caption">A little less scrolling. A little more connecting.</div></div>
    </main>}

    {screen === 'searching' && <main className="center-screen"><div className="search-orb"><Search size={34}/><span/></div><div className="eyebrow"><span className="pulse-dot"/> MATCHING IN PROGRESS</div><h2>Finding your <span>person</span>...</h2><p>We're looking for someone new to talk to.</p>{error && <div className="error-note">{error}</div>}<button className="secondary-button" onClick={leaveChat}><X size={17}/> Cancel search</button></main>}

    {screen === 'chat' && <main className="chat-layout"><section className="chat-panel">
      <div className="chat-head"><div className="chat-person">{partner?.avatar ? <img className="chat-avatar" src={partner.avatar} alt=""/> : <span className="avatar avatar-purple"><UserRound size={20}/></span>}<div><b>{partner?.name || 'Stranger'}{partner?.age ? ` · ${partner.age}` : ''}</b><small>{partnerLeft ? 'Disconnected' : <><span className="live-dot"/> Connected · Say hello!</>}</small></div></div><div style={{display:'flex',alignItems:'center',gap:8,position:'relative'}}><button type="button" className="icon-button" aria-label="User options" title="User options" onClick={()=>setShowUserMenu(v=>!v)}><MoreVertical size={20}/></button>{showUserMenu && <div role="menu" style={{position:'absolute',right:0,top:'calc(100% + 8px)',zIndex:30,minWidth:170,padding:6,borderRadius:12,background:'#171326',border:'1px solid rgba(255,255,255,.16)',boxShadow:'0 12px 30px rgba(0,0,0,.35)'}}><button type="button" role="menuitem" onClick={reportPartner} style={{display:'flex',alignItems:'center',gap:9,width:'100%',padding:'11px 10px',border:0,borderRadius:8,background:'transparent',color:'#fff',textAlign:'left',cursor:'pointer'}}><Flag size={16}/> Report User</button><button type="button" role="menuitem" onClick={blockPartner} style={{display:'flex',alignItems:'center',gap:9,width:'100%',padding:'11px 10px',border:0,borderRadius:8,background:'transparent',color:'#ff9baf',textAlign:'left',cursor:'pointer'}}><Ban size={16}/> Block User</button><a role="menuitem" href="mailto:support.wetalk@gmail.com" style={{display:'flex',alignItems:'center',gap:9,width:'100%',padding:'11px 10px',borderRadius:8,color:'#fff',textDecoration:'none'}}><Mail size={16}/> Contact Support</a></div>}<button className="leave-button" onClick={leaveChat}><LogOut size={16}/> Leave chat</button></div></div>
      <div className="chat-messages">
        {partnerLeft && <div className="chat-ended"><div className="ended-symbol"><X size={28}/></div><h2>Stranger Left the Chat</h2><p>Chat Ended</p><span className="reconnect-hint">Tap Reconnect whenever you're ready.</span></div>}
        {!partnerLeft && messages.map(m => <div key={m.id} className={`message-row ${m.sender_id===user?.id?'mine':'theirs'}`}><div className="message-bubble">{m.body?.startsWith(imagePrefix) ? (m.displayPhotoUrl ? <a href={m.displayPhotoUrl} target="_blank" rel="noreferrer"><img className="chat-photo" src={m.displayPhotoUrl} alt="Shared photo"/></a> : 'Photo unavailable') : m.body}<small>{new Date(m.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</small></div></div>)}
        <div ref={bottomRef}/>
      </div>
      <form className={`composer ${partnerLeft ? 'composer-ended' : ''}`} onSubmit={sendMessage}>
        {partnerLeft && <button type="button" className="reconnect-button" onClick={reconnectChat} disabled={busy}><Search size={17}/>{busy ? 'Searching…' : 'Reconnect'}</button>}
        <input value={draft} onChange={e=>setDraft(e.target.value)} placeholder={partnerLeft ? 'Chat ended' : (uploading ? 'Uploading photo…' : 'Write a message...')} maxLength={2000} disabled={partnerLeft}/>
        {!partnerLeft && <button className="send-button" type="submit" disabled={!draft.trim() || uploading}><Send size={18}/></button>}
        <input id="chatPhotoInput" hidden type="file" accept="image/*" onChange={sendPhoto}/>
        <div className="composer-tools">
          <button type="button" className="composer-icon" title="Send photo" onClick={() => document.getElementById('chatPhotoInput')?.click()} disabled={uploading || partnerLeft}><ImagePlus size={21}/></button>
          <button type="button" className="composer-icon" title="Choose emoji" onClick={() => setShowEmoji(v=>!v)} disabled={partnerLeft}><Smile size={21}/></button>
        </div>
        {showEmoji && !partnerLeft && <div className="emoji-pop emoji-picker"><div className="emoji-tabs">{Object.keys(emojiGroups).map(tab=><button type="button" className={emojiTab===tab?'active':''} key={tab} onClick={()=>setEmojiTab(tab)}>{tab}</button>)}</div><div className="emoji-grid">{emojis.map((em,i)=><button type="button" key={`${emojiTab}-${i}`} onClick={()=>addEmoji(em)}>{em}</button>)}</div></div>}
      </form>
      {error && <div className="chat-error">{error}{reportSubmitted && <> <a href="mailto:support.wetalk@gmail.com" style={{color:'inherit',fontWeight:700,textDecoration:'underline'}}>Contact Support</a></>}</div>}
    </section><aside className="chat-aside"><div className="aside-icon"><ShieldCheck size={24}/></div><h3>Your space.<br/><span>Your rules.</span></h3><p>Keep personal details private. Only share photos you're comfortable sharing. Leave any chat instantly.</p><button onClick={()=>setShowSafety(true)}>Safety tips <ArrowRight size={15}/></button></aside></main>}

    <footer className="footer"><span>© 2026 We Talk</span><span>Made for meaningful moments <Heart size={12}/></span><span>Text chat only · No calls</span><a href="mailto:support.wetalk@gmail.com" style={{color:'inherit',textDecoration:'underline',fontWeight:700}}>Contact Support</a></footer>
    {showPrivacyNotice && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="privacy-title"><div className="safety-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" aria-label="Close privacy notice" onClick={()=>setShowPrivacyNotice(false)}><X size={18}/></button><div className="safety-icon"><ShieldCheck size={26}/></div><h2 id="privacy-title">Rules &amp; Privacy</h2><p>Please read these guidelines before starting a conversation on We Talk.</p><ul><li>We Talk is for adults aged 18 and over. Your age is self-declared.</li><li>Be respectful. Harassment, threats, hate speech, and abusive behaviour are not allowed.</li><li>Do not share passwords, bank details, UPI PINs, OTPs, or other sensitive financial information.</li><li>Your chats and photos are private from other users, but We Talk administrators may access them when necessary for safety or support.</li><li>Chats are not end-to-end encrypted. Only share photos you are comfortable sharing.</li><li>You can report or block a user and leave a conversation at any time.</li></ul><button className="primary-button" onClick={acceptPrivacyAndStart}>I Agree &amp; Continue <CheckCircle2 size={18}/></button><button className="secondary-button" style={{width:'100%',marginTop:10}} onClick={()=>setShowPrivacyNotice(false)}>Cancel</button></div></div>}

    {showSafety && <div className="modal-backdrop" onClick={()=>setShowSafety(false)}><div className="safety-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowSafety(false)}><X size={18}/></button><div className="safety-icon"><ShieldCheck size={26}/></div><h2>Keep it kind. Keep it safe.</h2><p>We Talk is intended for adults aged 18 and over.</p><ul><li>Age is self-declared and is not identity-verified.</li><li>Never share passwords, financial details, or your home address.</li><li>Only share photos you're comfortable sharing with a stranger.</li><li>Chat photos are stored privately and shown through temporary access links. Chats are not end-to-end encrypted.</li><li>Leave the conversation whenever you feel uncomfortable.</li></ul><button className="primary-button" onClick={()=>setShowSafety(false)}>Got it <CheckCircle2 size={18}/></button></div></div>}
  </div>
}
