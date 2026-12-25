import { useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { MessageCircle, ShieldCheck, Sparkles, ArrowRight, Send, X, Search, Heart, Smile, ImagePlus, UserRound, CheckCircle2, Wifi, WifiOff, LogOut, Pencil, Camera, MoreVertical, Flag, Ban, Mail, UserPlus, Users, Plus, UserCheck, House } from 'lucide-react'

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
  const [endedByMe, setEndedByMe] = useState(false)
  const [showPartnerProfile, setShowPartnerProfile] = useState(false)
  const [friendRequests, setFriendRequests] = useState([])
  const [friendProfiles, setFriendProfiles] = useState({})
  const [unreadCounts, setUnreadCounts] = useState({})
  const [friendsReturnScreen, setFriendsReturnScreen] = useState('home')
  const [friendActionBusy, setFriendActionBusy] = useState(false)
  const [friendAcceptedNotice, setFriendAcceptedNotice] = useState(null)
  const [friendMenuOpen, setFriendMenuOpen] = useState(false)
  const [showMediaMenu, setShowMediaMenu] = useState(false)
  const [showEmoji, setShowEmoji] = useState(false)
  const [emojiTab, setEmojiTab] = useState('Smileys')
  const [showSafety, setShowSafety] = useState(false)
  const [showPrivacyNotice, setShowPrivacyNotice] = useState(false)
  const [legalModal, setLegalModal] = useState('')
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

  useEffect(() => { if (user) loadFriends().catch(e => setError(e.message)) }, [user])
  useEffect(() => {
    if (!user || !supabase) return
    const channel = supabase.channel(`friend-accept-${user.id}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'friend_requests', filter: `requester_id=eq.${user.id}` }, async payload => {
        if (payload.new?.status !== 'accepted' || payload.old?.status === 'accepted') return
        const { data: accepter } = await supabase.from('profiles').select('display_name').eq('id', payload.new.recipient_id).maybeSingle()
        setFriendAcceptedNotice({ name: accepter?.display_name || 'Your friend' })
        loadFriends().catch(() => {})
        window.setTimeout(() => setFriendAcceptedNotice(null), 6500)
      }).subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [user])
  useEffect(() => { if (!user || !['home','friends','chat'].includes(screen)) return; const timer = setInterval(() => loadFriends().catch(() => {}), 20000); return () => clearInterval(timer) }, [user, screen])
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

  async function loadFriends() {
    if (!user) return
    const { data, error: requestError } = await supabase.from('friend_requests').select('*').or(`requester_id.eq.${user.id},recipient_id.eq.${user.id}`).order('created_at', { ascending: false })
    if (requestError) throw requestError
    const rows = data || []
    setFriendRequests(rows)
    const acceptedFriendIds = [...new Set(rows.filter(r => r.status === 'accepted').map(r => r.requester_id === user.id ? r.recipient_id : r.requester_id))]
    const ids = [...new Set(rows.flatMap(r => [r.requester_id, r.recipient_id]).filter(id => id !== user.id))]
    if (!ids.length) { setFriendProfiles({}); setUnreadCounts({}); return }
    const { data: profiles, error: profileError } = await supabase.from('profiles').select('id,display_name,age,avatar_url').in('id', ids)
    if (profileError) throw profileError
    const mapped = {}
    for (const profile of profiles || []) {
      let avatar = ''
      if (profile.avatar_url) {
        const { data: signed } = await supabase.storage.from('chat-photos').createSignedUrl(profile.avatar_url, 60 * 60)
        avatar = signed?.signedUrl || ''
      }
      mapped[profile.id] = { ...profile, avatar }
    }
    setFriendProfiles(mapped)

    // Count incoming messages only in active rooms shared with accepted friends.
    const nextUnread = {}
    if (acceptedFriendIds.length) {
      const { data: rooms, error: roomsError } = await supabase.from('chat_rooms')
        .select('id,user_one,user_two').eq('active', true)
        .or(`user_one.eq.${user.id},user_two.eq.${user.id}`)
      if (roomsError) throw roomsError
      const friendRooms = (rooms || []).filter(r => acceptedFriendIds.includes(r.user_one === user.id ? r.user_two : r.user_one))
      const roomIds = friendRooms.map(r => r.id)
      if (roomIds.length) {
        const { data: incoming, error: messagesError } = await supabase.from('messages')
          .select('room_id,sender_id,created_at').in('room_id', roomIds).neq('sender_id', user.id)
        if (messagesError) throw messagesError
        for (const message of incoming || []) {
          const roomRow = friendRooms.find(r => r.id === message.room_id)
          if (!roomRow) continue
          const friendId = roomRow.user_one === user.id ? roomRow.user_two : roomRow.user_one
          const acceptedRow = rows.find(r => r.status === 'accepted' && (r.requester_id === friendId || r.recipient_id === friendId))
          let lastSeen = acceptedRow?.updated_at ? new Date(acceptedRow.updated_at).getTime() : 0
          try { lastSeen = Number(localStorage.getItem(`wetalk_friend_seen_${user.id}_${friendId}`) || lastSeen) } catch {}
          if (new Date(message.created_at).getTime() > lastSeen) nextUnread[friendId] = (nextUnread[friendId] || 0) + 1
        }
      }
    }
    setUnreadCounts(nextUnread)
  }

  async function openFriends(from = screen) {
    setError('')
    setFriendsReturnScreen(from)
    try { await loadFriends(); setScreen('friends') }
    catch (err) { setError(err.message || 'Friends load nahi ho paaye.') }
  }

  function markFriendRead(friendId) {
    try { localStorage.setItem(`wetalk_friend_seen_${user?.id}_${friendId}`, String(Date.now())) } catch {}
    setUnreadCounts(old => ({ ...old, [friendId]: 0 }))
  }

  function currentFriendRequest() {
    if (!user || !partner) return null
    return friendRequests.find(r => (r.requester_id === user.id && r.recipient_id === partner.id) || (r.requester_id === partner.id && r.recipient_id === user.id)) || null
  }

  async function sendFriendRequest() {
    if (!user || !partner?.id || friendActionBusy) return
    setFriendActionBusy(true); setError('')
    try {
      const { data: existing, error: lookupError } = await supabase.from('friend_requests').select('*').or(`and(requester_id.eq.${user.id},recipient_id.eq.${partner.id}),and(requester_id.eq.${partner.id},recipient_id.eq.${user.id})`).maybeSingle()
      if (lookupError && lookupError.code !== 'PGRST116') throw lookupError
      if (existing) {
        if (existing.status === 'pending' && existing.recipient_id === user.id) {
          const { error: acceptError } = await supabase.from('friend_requests').update({ status: 'accepted', updated_at: new Date().toISOString() }).eq('id', existing.id)
          if (acceptError) throw acceptError
        }
      } else {
        // The request is keyed by permanent Supabase user IDs, never by display names.
        const { error: insertError } = await supabase.from('friend_requests').insert({ requester_id: user.id, recipient_id: partner.id, status: 'pending' })
        // A simultaneous request from another tab/device may win the unique-pair race.
        if (insertError && insertError.code !== '23505') throw insertError
      }
      await loadFriends()
    } catch (err) {
      if (err.code === '23505') {
        await loadFriends().catch(() => {})
        setError('This friend request already exists.')
      } else setError(err.message || 'Friend request nahi bhej paye.')
    }
    finally { setFriendActionBusy(false) }
  }

  async function openFriendChat(friendId) {
    if (!user || busy) return
    markFriendRead(friendId)
    setBusy(true); setError('')
    try {
      const { data, error: chatError } = await supabase.rpc('start_friend_chat', { p_friend_id: friendId })
      if (chatError) throw chatError
      const match = Array.isArray(data) ? data[0] : data
      if (!match?.room_id) throw new Error('Could not open this friend chat.')
      await enterRoom(match)
    } catch (err) { setError(err.message || 'Friend chat open nahi ho payi.'); setBusy(false) }
  }

  async function acceptFriendRequest(requestId) {
    if (friendActionBusy) return
    setFriendActionBusy(true)
    try {
      const { error: acceptError } = await supabase.from('friend_requests').update({ status: 'accepted', updated_at: new Date().toISOString() }).eq('id', requestId).eq('recipient_id', user.id)
      if (acceptError) throw acceptError
      await loadFriends()
    } catch (err) { setError(err.message || 'Request accept nahi hui.') }
    finally { setFriendActionBusy(false) }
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
        setRoom(null); setPartner(null); setMessages([]); setPartnerLeft(false); setEndedByMe(false)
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
    // The remaining participant sees the other participant's display name.
    if (autoMatchRef.current) return
    autoMatchRef.current = true
    setPartnerLeft(true)
    setEndedByMe(false)
    setBusy(false)
    setShowEmoji(false)
    setShowMediaMenu(false)
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
  }

  async function reconnectChat() {
    if (!partnerLeft || busy) return
    await beginMatching(true, null)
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
    // Always read the matched user's saved profile gender. Different matching
    // RPC paths can return different partner_gender values on each side.
    const { data: partnerProfile, error: partnerProfileError } = await supabase
      .from('profiles')
      .select('gender')
      .eq('id', match.partner_id)
      .maybeSingle()
    const rpcPartnerGender = ['Male', 'Female'].includes(match.partner_gender)
      ? match.partner_gender
      : 'Prefer not to say'
    const partnerGender = ['Male', 'Female'].includes(partnerProfile?.gender)
      ? partnerProfile.gender
      : rpcPartnerGender
    setPartner({ id: match.partner_id, name: match.partner_name || 'Stranger', age: match.partner_age || null, gender: partnerGender, avatar: partnerAvatar })
    setPartnerLeft(false); setEndedByMe(false); setMessages([]); setDraft(''); setShowEmoji(false); setError('')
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
    if (partnerLeft) return
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
    if (channelRef.current) { await supabase.removeChannel(channelRef.current); channelRef.current = null }
    if (room) {
      const { error: leaveError } = await supabase.rpc('leave_chat', { p_room_id: room })
      if (leaveError) { setError(leaveError.message); return }
      // Keep this screen open so the leaver sees their own end state and Find New.
      autoMatchRef.current = true
      setPartnerLeft(true)
      setEndedByMe(true)
      setBusy(false)
      setShowEmoji(false)
      setShowMediaMenu(false)
      setShowUserMenu(false)
      setScreen('chat')
      return
    }
    setRoom(null); setPartner(null); setMessages([]); setPartnerLeft(false); setEndedByMe(false); setBusy(false); setScreen('home')
  }
  function addEmoji(emoji) { setDraft(v => v + emoji) }

  async function goHome() {
    if (screen === 'home') { window.location.reload(); return }
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null }
    if (channelRef.current) { await supabase.removeChannel(channelRef.current); channelRef.current = null }
    if (room) await supabase.rpc('leave_chat', { p_room_id: room })
    setRoom(null); setPartner(null); setMessages([]); setPartnerLeft(false); setEndedByMe(false); setBusy(false); setShowEmoji(false); setScreen('home')
  }

  return <div className={`app-shell screen-${screen}`}>
    <div className="ambient ambient-one"/><div className="ambient ambient-two"/>
    {friendAcceptedNotice && <div className="friend-accepted-toast" role="status" aria-live="polite"><div className="friend-toast-icon"><UserCheck size={19}/></div><div><strong>Friend Request Accepted</strong><span>Request accepted by {friendAcceptedNotice.name}</span><b>You are now Friends! 🎉</b></div><button type="button" onClick={()=>setFriendAcceptedNotice(null)} aria-label="Dismiss notification"><X size={16}/></button></div>}
    <header className="topbar">
      <button className="brand" onClick={goHome}><span className="brand-mark"><MessageCircle size={21}/></span><span>we<span className="brand-accent">talk</span><small style={{display:"block",fontSize:9,letterSpacing:"2px",lineHeight:1.35,marginTop:4,whiteSpace:"nowrap",opacity:0.78}}>TALK LIKE NOBODY'S WATCHING</small></span></button>
      <div className="top-right"><a href="mailto:support.wetalk@gmail.com" className="header-support" style={{display:"inline-flex",alignItems:"center",gap:6,color:"inherit",textDecoration:"none",fontSize:13,fontWeight:600,whiteSpace:"nowrap"}}><Mail size={15}/> Support</a><span className={`connection ${configured && status === 'Connected' ? 'online' : ''}`}>{configured && status === 'Connected' ? <Wifi size={14}/> : <WifiOff size={14}/>} {configured ? status : 'Setup required'}</span><button className="icon-button" onClick={() => setShowSafety(true)} aria-label="Safety"><ShieldCheck size={19}/></button></div>
    </header>

    {screen === 'home' && <main className="hero-wrap">
      <div className="hero-copy"><div className="eyebrow"><span className="pulse-dot"/> YOUR NEXT CONVERSATION STARTS HERE</div><button type="button" className="home-friends-button" onClick={()=>openFriends('home')}><Users size={17}/> My Friends {friendRequests.filter(r=>r.status==='pending' && r.recipient_id===user?.id).length>0 && <span className="home-friend-count">{friendRequests.filter(r=>r.status==='pending' && r.recipient_id===user?.id).length}</span>}{Object.values(unreadCounts).some(n=>n>0) && <span className="home-friend-unread-dot" aria-label="Unread friend messages"/>}</button><h1>Meet someone.<br/><span>Feel something</span><i>.</i></h1><p className="hero-sub">No profiles to impress. No pressure to be perfect.<br className="desktop-break"/> Just real conversations with people around the world.</p>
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
      <div className="hero-art"><div className="india-banner-wrap"><div className="india-friends-banner"><div className="india-banner-title">Connect with Indian Friends</div><div className="india-banner-subtitle">MEET NEW PEOPLE · SHARE STORIES · MAKE FRIENDS</div></div><span className="india-flag" aria-label="Indian flag">🇮🇳</span></div><div className="love-lust-banner"><div className="love-lust-title">LOVE <span>✦</span> LUST</div><div className="love-lust-tagline">Strangers Today. Stories Tonight.</div><div className="love-lust-subtitle">No Names. No Judgement. Just Real Connections.</div></div><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="glow-core"><div className="core-icon"><MessageCircle size={58}/><span className="core-spark">✦</span></div></div><div className="float-card float-top"><span className="avatar avatar-purple">A</span><div><b>Alex, 24</b><small>Just joined the chat</small></div><span className="live-dot"/></div><div className="float-card float-bottom"><span className="avatar avatar-pink">J</span><div><b>Jamie, 28</b><small>“Hey! How's your day?”</small></div><span className="tiny-heart">♥</span></div><div className="art-caption">A little less scrolling. A little more connecting.</div></div>
    </main>}

    {screen === 'friends' && <main className="friends-page">
      <div className="friends-heading"><button className="secondary-button" onClick={()=>setScreen(friendsReturnScreen)}><ArrowRight size={16} style={{transform:'rotate(180deg)'}}/> Back to {friendsReturnScreen === 'chat' ? 'chat' : 'home'}</button><div><h2>My <span>Friends</span></h2><p>Your accepted connections and friend requests.</p></div><button className="icon-button" onClick={()=>loadFriends().catch(e=>setError(e.message))} title="Refresh"><Search size={18}/></button></div>
      {error && <div className="error-note">{error}</div>}
      <section className="friends-section"><h3>Friend Requests</h3>
        {friendRequests.filter(r=>r.status==='pending' && r.recipient_id===user?.id).length===0 && <p className="friends-empty">No new friend requests.</p>}
        {friendRequests.filter(r=>r.status==='pending' && r.recipient_id===user?.id).map(r=>{const person=friendProfiles[r.requester_id]||{};return <div className="friend-row" key={r.id}><div className="friend-avatar">{person.avatar?<img src={person.avatar} alt=""/>:<UserRound/>}</div><div className="friend-details"><b>{person.display_name||'We Talk user'}</b><small>{person.age?`${person.age} years old`:'Member'} · Wants to be friends</small></div><button className="friend-accept" onClick={()=>acceptFriendRequest(r.id)} disabled={friendActionBusy}><UserCheck size={16}/> Accept</button></div>})}
      </section>
      <section className="friends-section"><h3>My Friends</h3>
        {friendRequests.filter(r=>r.status==='accepted').length===0 && <p className="friends-empty">You haven't added any friends yet.</p>}
        {friendRequests.filter(r=>r.status==='accepted').map(r=>{const id=r.requester_id===user?.id?r.recipient_id:r.requester_id;const person=friendProfiles[id]||{};return <div className="friend-row" key={r.id}><div className="friend-avatar">{person.avatar?<img src={person.avatar} alt=""/>:<UserRound/>}</div><div className="friend-details"><b>{person.display_name||'We Talk user'}</b><small>{person.age?`${person.age} years old`:'Member'} · Friends</small>{unreadCounts[id]>0 && <small className="friend-unread-label">{unreadCounts[id]} unread message{unreadCounts[id]===1?'':'s'}</small>}</div><button type="button" className="friend-chat-button" onClick={()=>openFriendChat(id)} disabled={busy}><MessageCircle size={15}/> Chat</button><span className="friend-accepted"><CheckCircle2 size={15}/> Accepted</span></div>})}
      </section>
      <section className="friends-section"><h3>Sent Requests</h3>
        {friendRequests.filter(r=>r.status==='pending' && r.requester_id===user?.id).length===0 && <p className="friends-empty">No pending sent requests.</p>}
        {friendRequests.filter(r=>r.status==='pending' && r.requester_id===user?.id).map(r=>{const person=friendProfiles[r.recipient_id]||{};return <div className="friend-row" key={r.id}><div className="friend-avatar">{person.avatar?<img src={person.avatar} alt=""/>:<UserRound/>}</div><div className="friend-details"><b>{person.display_name||'We Talk user'}</b><small>Friend request sent</small></div><span className="friend-pending">Pending</span></div>})}
      </section>
    </main>}

    {screen === 'searching' && <main className="center-screen"><div className="search-orb"><Search size={34}/><span/></div><div className="eyebrow"><span className="pulse-dot"/> MATCHING IN PROGRESS</div><h2>Finding your <span>person</span>...</h2><p>We're looking for someone new to talk to.</p>{error && <div className="error-note">{error}</div>}<button className="secondary-button" onClick={leaveChat}><X size={17}/> Cancel search</button></main>}

    {screen === 'chat' && <main className="chat-layout"><div className="chat-brand-bar"><div className="chat-brand-lockup"><div className="chat-brand-name">WeTalkIndia</div><div className="chat-brand-tagline">Like Nobody’s Watching</div></div><button type="button" className="chat-my-friends-button" onClick={()=>openFriends('chat')}><Users size={16}/> My Friends {friendRequests.filter(r=>r.status==='pending' && r.recipient_id===user?.id).length>0 && <span className="friend-request-count">{friendRequests.filter(r=>r.status==='pending' && r.recipient_id===user?.id).length}</span>}{Object.values(unreadCounts).some(n=>n>0) && <i className="friend-unread-dot" aria-label="Unread friend messages"/>}</button></div><section className="chat-panel">
      <div className="chat-head"><div className="chat-person"><button type="button" className="partner-avatar-button" onClick={()=>setShowPartnerProfile(true)} aria-label="View partner profile photo">{partner?.avatar ? <img className="chat-avatar" src={partner.avatar} alt="Partner profile"/> : <span className="avatar avatar-purple"><UserRound size={20}/></span>}</button><button type="button" className="partner-name-button" onClick={()=>setShowPartnerProfile(true)}><b>{partner?.name || 'Stranger'}{partner?.age ? ` · ${partner.age}` : ''} {partner?.gender === 'Male' ? <span className="partner-gender-icon male" role="img" aria-label="Male">♂</span> : partner?.gender === 'Female' ? <span className="partner-gender-icon female" role="img" aria-label="Female">♀</span> : null}</b><small>{partnerLeft ? 'Disconnected' : <><span className="live-dot"/> Connected · Say hello!</>}</small></button><button type="button" className={`friend-request-icon ${currentFriendRequest()?.status==='accepted'?'is-friend':''}`} title={currentFriendRequest()?.status==='accepted'?'Already friends':currentFriendRequest()?.status==='pending' && currentFriendRequest()?.requester_id===user?.id?'Request already sent':'Send or accept friend request'} aria-label={currentFriendRequest()?.status==='accepted'?'Already friends':currentFriendRequest()?.status==='pending' && currentFriendRequest()?.requester_id===user?.id?'Friend request already sent':'Send or accept friend request'} onClick={sendFriendRequest} disabled={friendActionBusy || currentFriendRequest()?.status==='accepted' || (currentFriendRequest()?.status==='pending' && currentFriendRequest()?.requester_id===user?.id)}>{currentFriendRequest()?.status==='accepted'?<UserCheck size={19}/>:currentFriendRequest()?.status==='pending' && currentFriendRequest()?.requester_id===user?.id?<CheckCircle2 size={19}/>:<UserPlus size={19}/>}</button></div><div style={{display:'flex',alignItems:'center',gap:8,position:'relative'}}><button type="button" className="icon-button" aria-label="User options" title="User options" onClick={()=>setShowUserMenu(v=>!v)}><MoreVertical size={20}/></button>{showUserMenu && <div role="menu" style={{position:'absolute',right:0,top:'calc(100% + 8px)',zIndex:30,minWidth:170,padding:6,borderRadius:12,background:'#171326',border:'1px solid rgba(255,255,255,.16)',boxShadow:'0 12px 30px rgba(0,0,0,.35)'}}><button type="button" role="menuitem" onClick={reportPartner} style={{display:'flex',alignItems:'center',gap:9,width:'100%',padding:'11px 10px',border:0,borderRadius:8,background:'transparent',color:'#fff',textAlign:'left',cursor:'pointer'}}><Flag size={16}/> Report User</button><button type="button" role="menuitem" onClick={blockPartner} style={{display:'flex',alignItems:'center',gap:9,width:'100%',padding:'11px 10px',border:0,borderRadius:8,background:'transparent',color:'#ff9baf',textAlign:'left',cursor:'pointer'}}><Ban size={16}/> Block User</button><a role="menuitem" href="mailto:support.wetalk@gmail.com" style={{display:'flex',alignItems:'center',gap:9,width:'100%',padding:'11px 10px',borderRadius:8,color:'#fff',textDecoration:'none'}}><Mail size={16}/> Contact Support</a></div>}<button type="button" className="chat-home-button" onClick={goHome} aria-label="Go to home" title="Home"><House size={19}/></button></div></div>
      <div className="chat-messages">
        {partnerLeft && <div className="chat-ended" role="status" aria-live="polite"><div className="ended-symbol"><X size={28}/></div><h2>{endedByMe ? 'You Left The Chat' : `${partner?.name || 'Stranger'} left the chat`}</h2><p>Chat Ended</p><span className="reconnect-hint">Tap Find New whenever you're ready.</span></div>}
        {!partnerLeft && messages.map(m => <div key={m.id} className={`message-row ${m.sender_id===user?.id?'mine':'theirs'}`}><div className="message-bubble">{m.body?.startsWith(imagePrefix) ? (m.displayPhotoUrl ? <a href={m.displayPhotoUrl} target="_blank" rel="noreferrer"><img className="chat-photo" src={m.displayPhotoUrl} alt="Shared photo"/></a> : 'Photo unavailable') : m.body}<small>{new Date(m.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</small></div></div>)}
        <div ref={bottomRef}/>
      </div>
      <form className={`composer ${partnerLeft ? 'composer-ended' : ''}`} onSubmit={sendMessage}>
        {partnerLeft ? <button type="button" className="reconnect-button" onClick={reconnectChat} disabled={busy}><Search size={17}/>{busy ? 'Searching…' : 'Find New'}</button> : <button type="button" className="composer-leave-button" onClick={leaveChat} aria-label="Leave chat" title="Leave chat"><X size={20}/></button>}
        <input value={draft} onChange={e=>setDraft(e.target.value)} placeholder={partnerLeft ? 'Chat ended' : (uploading ? 'Uploading photo…' : 'Write a message...')} maxLength={2000} disabled={partnerLeft}/>
        {!partnerLeft && <button className="send-button" type="submit" disabled={!draft.trim() || uploading}><Send size={18}/></button>}
        <input id="chatPhotoInput" hidden type="file" accept="image/*" onChange={sendPhoto}/><input id="chatCameraInput" hidden type="file" accept="image/*" capture="environment" onChange={sendPhoto}/>
        <div className="composer-tools">
          <div className="media-menu-wrap"><button type="button" className="composer-icon" title="Add photo" onClick={()=>setShowMediaMenu(v=>!v)} disabled={uploading || partnerLeft}><Plus size={23}/></button>{showMediaMenu && <div className="media-pop"><button type="button" onClick={()=>{setShowMediaMenu(false);document.getElementById('chatPhotoInput')?.click()}}><ImagePlus size={17}/> Gallery</button><button type="button" onClick={()=>{setShowMediaMenu(false);document.getElementById('chatCameraInput')?.click()}}><Camera size={17}/> Take Photo</button></div>}</div>
          <button type="button" className="composer-icon" title="Choose emoji" onClick={() => setShowEmoji(v=>!v)} disabled={partnerLeft}><Smile size={21}/></button>
        </div>
        {showEmoji && !partnerLeft && <div className="emoji-pop emoji-picker"><div className="emoji-tabs">{Object.keys(emojiGroups).map(tab=><button type="button" className={emojiTab===tab?'active':''} key={tab} onClick={()=>setEmojiTab(tab)}>{tab}</button>)}</div><div className="emoji-grid">{emojis.map((em,i)=><button type="button" key={`${emojiTab}-${i}`} onClick={()=>addEmoji(em)}>{em}</button>)}</div></div>}
      </form>
      {error && <div className="chat-error">{error}{reportSubmitted && <> <a href="mailto:support.wetalk@gmail.com" style={{color:'inherit',fontWeight:700,textDecoration:'underline'}}>Contact Support</a></>}</div>}
    </section><aside className="chat-aside"><div className="aside-icon"><ShieldCheck size={24}/></div><h3>Your space.<br/><span>Your rules.</span></h3><p>Keep personal details private. Only share photos you're comfortable sharing. Leave any chat instantly.</p><button onClick={()=>setShowSafety(true)}>Safety tips <ArrowRight size={15}/></button></aside></main>}

    {screen === 'home' && <footer className="footer" style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:'12px 22px',flexWrap:'wrap'}}>
      <span>© 2026 We Talk</span><span>Made for meaningful moments <Heart size={12}/></span><span>Text chat only · No calls</span>
      <nav aria-label="Footer navigation" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'10px 20px',flexWrap:'wrap',width:'100%',paddingTop:12,borderTop:'1px solid rgba(255,255,255,.12)'}}>
        <button type="button" onClick={goHome} className="footer-legal-link" style={{border:0,background:"transparent",padding:0,color:"inherit",font:"inherit",textDecoration:"underline",cursor:"pointer"}}>Home</button>
        <button type="button" onClick={()=>setLegalModal('about')} className="footer-legal-link" style={{border:0,background:"transparent",padding:0,color:"inherit",font:"inherit",textDecoration:"underline",cursor:"pointer"}}>About Us</button>
        <button type="button" onClick={()=>setLegalModal('privacy')} className="footer-legal-link" style={{border:0,background:"transparent",padding:0,color:"inherit",font:"inherit",textDecoration:"underline",cursor:"pointer"}}>Privacy Policy</button>
        <button type="button" onClick={()=>setLegalModal('terms')} className="footer-legal-link" style={{border:0,background:"transparent",padding:0,color:"inherit",font:"inherit",textDecoration:"underline",cursor:"pointer"}}>Terms &amp; Conditions</button>
        <button type="button" onClick={()=>setLegalModal('guidelines')} className="footer-legal-link" style={{border:0,background:"transparent",padding:0,color:"inherit",font:"inherit",textDecoration:"underline",cursor:"pointer"}}>Community Guidelines</button>
        <a href="mailto:support.wetalk@gmail.com" className="footer-legal-link" style={{border:0,background:"transparent",padding:0,color:"inherit",font:"inherit",textDecoration:"underline",cursor:"pointer"}}>Contact Support</a>
      </nav>
    </footer>}
    {legalModal && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="legal-modal-title" onClick={()=>setLegalModal('')}>
      <div className="safety-modal" onClick={e=>e.stopPropagation()} style={{width:'min(680px, calc(100vw - 32px))',maxHeight:'82vh',overflowY:'auto',textAlign:'left'}}>
        <button className="modal-close" aria-label="Close" onClick={()=>setLegalModal('')}><X size={18}/></button>
        <div className="safety-icon"><ShieldCheck size={26}/></div>
        {legalModal === 'about' && <><h2 id="legal-modal-title">About We Talk</h2>
          <p>We Talk is a place to meet new people, start friendly conversations and build meaningful connections. We believe a simple conversation can turn strangers into friends.</p>
          <p>Our goal is to encourage friendship, kindness and respectful communication by making it easier for adults to connect with new people. Whether you want to share a thought, learn about someone else's experiences or simply say hello, We Talk gives you a space to begin.</p>
          <p>We Talk currently offers text-based random chat. We do not promise that every conversation will lead to a friendship, and users choose for themselves whether to continue a conversation.</p>
          <p><strong>Connect respectfully. Be kind. Make new friends.</strong></p></>}
        {legalModal === 'privacy' && <><h2 id="legal-modal-title">Privacy Policy</h2>
          <p><strong>Effective date:</strong> 25 December 2026</p>
          <p>This policy explains how We Talk handles information when you use the website. By using We Talk, you understand the practices described below.</p>
          <h3>Information we collect</h3><ul><li>Profile details you provide, such as display name, age, gender preference and optional profile photo.</li><li>Messages and photos you send during a chat, along with chat and report information needed to operate the service and address safety issues.</li><li>Basic technical information that may be processed by our hosting, database, storage and security providers to operate and protect the website.</li></ul>
          <h3>How information is used</h3><ul><li>To create your temporary chat profile, match users and deliver messages and photos.</li><li>To maintain, troubleshoot and secure We Talk.</li><li>To process reports, blocks and support requests and help enforce our rules.</li><li>To comply with applicable legal obligations and respond to valid legal requests.</li></ul>
          <h3>Chats, photos and access</h3><p>Chats are not end-to-end encrypted. Do not treat conversations as confidential or share information you would not want a stranger to know. Other chat participants can read messages and view photos you send. Authorised We Talk operators or service providers may access relevant information when reasonably necessary for support, security, abuse prevention, maintenance or legal compliance. Photos may be stored in our service storage and displayed using temporary access links.</p>
          <h3>Sharing and service providers</h3><p>We do not sell your personal information. Information may be processed by the hosting, database, storage and other technical providers used to run We Talk, or disclosed where required by law or necessary to protect users, the service or others.</p>
          <h3>Retention and security</h3><p>We retain information for as long as reasonably needed to operate the service, resolve reports, maintain security and meet legal obligations. We use access controls and service-level safeguards, but no internet service can guarantee absolute security.</p>
          <h3>Your choices and safety</h3><p>Do not share passwords, OTPs, UPI PINs, bank details, identity documents or your home address. You may stop chatting at any time and use available report and block tools. For privacy or data requests, contact support.wetalk@gmail.com. We may need to verify a request before acting on it.</p>
          <h3>Children</h3><p>We Talk is intended only for people aged 18 or older. Age is self-declared and is not identity-verified. We do not knowingly intend to provide the service to anyone under 18. If you believe a minor is using the service, contact support.</p>
          <h3>Changes and contact</h3><p>We may update this policy as the service changes. The revised policy will be posted here with an updated effective date. Questions can be sent to support.wetalk@gmail.com.</p></>}
        {legalModal === 'terms' && <><h2 id="legal-modal-title">Terms &amp; Conditions</h2>
          <p><strong>Effective date:</strong> 25 December 2026</p><p>By accessing or using We Talk, you agree to these Terms. If you do not agree, do not use the service.</p>
          <h3>Eligibility</h3><p>You must be at least 18 years old to use We Talk. You confirm that the age you enter is accurate. We Talk currently relies on self-declared age and does not verify identity.</p>
          <h3>What the service provides</h3><p>We Talk provides an online text-chat service intended to help adults meet and communicate with new people. Availability, matching and uninterrupted access are not guaranteed. Features may change or be suspended.</p>
          <h3>Acceptable use</h3><p>You agree to communicate respectfully and not use We Talk to harass, threaten, stalk, defraud, exploit or harm anyone; share unlawful, abusive, hateful, sexually exploitative or non-consensual content; impersonate another person; violate another person's privacy or intellectual property; distribute spam, malware or scams; or interfere with the website or its security.</p>
          <h3>User content and conversations</h3><p>You are responsible for the messages, photos and other content you submit and must have the rights and permissions needed to share them. Do not send intimate, explicit or otherwise sensitive images to strangers. Conversations are not end-to-end encrypted and may be accessible to authorised operators when needed for safety, support, security or legal compliance. We do not guarantee that other users will keep information private.</p>
          <h3>Safety, reports and enforcement</h3><p>You can leave a chat and use available report and block features. We may investigate reported activity and may restrict or suspend access where we reasonably believe these Terms or applicable law have been violated. We are not required to monitor every conversation and cannot guarantee that all harmful conduct will be detected.</p>
          <h3>Privacy</h3><p>Your use of We Talk is also subject to the Privacy Policy shown in this website.</p>
          <h3>Availability and disclaimers</h3><p>The service is provided on an “as available” basis to the extent permitted by law. We do not guarantee matches, friendships, uninterrupted service or that other users' statements are accurate. Use reasonable care when interacting with strangers.</p>
          <h3>Limitation and changes</h3><p>To the extent permitted by applicable law, We Talk is not responsible for user-generated content or the independent conduct of other users. Nothing in these Terms excludes rights or liabilities that cannot legally be excluded. We may update these Terms or modify the service; continued use after changes take effect means you accept the updated Terms.</p>
          <h3>Governing law and contact</h3><p>These Terms are subject to the laws of India, and courts with jurisdiction in India may hear disputes, subject to applicable law. Contact support.wetalk@gmail.com for questions or concerns.</p></>}
        {legalModal === 'guidelines' && <><h2 id="legal-modal-title">Community Guidelines</h2>
          <p>We Talk is built for friendly conversations and positive connections. Help keep it welcoming for everyone.</p>
          <h3>Be respectful</h3><ul><li>Treat every person with dignity and kindness.</li><li>No harassment, bullying, threats, hate speech, intimidation or repeated unwanted contact.</li><li>Respect boundaries. If someone wants to end a conversation, let them leave.</li></ul>
          <h3>Keep it safe</h3><ul><li>Never ask for or share passwords, OTPs, UPI PINs, bank details, identity documents or home addresses.</li><li>Never pressure anyone to share photos, personal details or move to another platform.</li><li>Do not share another person's private messages, images or personal information without permission.</li><li>Do not send explicit, sexual, exploitative or non-consensual images or content.</li></ul>
          <h3>Do not misuse the service</h3><ul><li>No scams, spam, impersonation, fraud, illegal activity, malware or attempts to disrupt the service.</li><li>Do not use We Talk if you are under 18.</li><li>Do not upload content that violates another person's rights or applicable law.</li></ul>
          <h3>Report and block</h3><p>If someone makes you uncomfortable or breaks these guidelines, leave the chat and use Report User or Block User. Reports help us review concerns, but we cannot guarantee immediate action or prevent every harmful interaction.</p>
          <p><strong>Our shared goal: make We Talk a safer, kinder place to meet new people.</strong> For help, contact support.wetalk@gmail.com.</p></>}
        <button className="primary-button" style={{width:'100%',marginTop:16}} onClick={()=>setLegalModal('')}>Close</button>
      </div>
    </div>}
    {showPartnerProfile && partner && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Partner profile" onClick={()=>setShowPartnerProfile(false)}><div className="partner-profile-modal" onClick={e=>e.stopPropagation()}><button type="button" className="modal-close" aria-label="Close profile" onClick={()=>setShowPartnerProfile(false)}><X size={18}/></button>{partner.avatar ? <img className="partner-profile-photo" src={partner.avatar} alt="Partner profile"/> : <div className="partner-profile-placeholder"><UserRound size={58}/></div>}<h2>{partner.name || 'Stranger'}</h2>{partner.age ? <p>{partner.age} years old</p> : <p>We Talk member</p>}</div></div>}
    {showPrivacyNotice && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="privacy-title"><div className="safety-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" aria-label="Close privacy notice" onClick={()=>setShowPrivacyNotice(false)}><X size={18}/></button><div className="safety-icon"><ShieldCheck size={26}/></div><h2 id="privacy-title">🔒 Your Privacy</h2><p>Your chats and photos are private from other users, but We Talk admins may access them when necessary.</p><ul><li>Chats are not end-to-end encrypted.</li><li>Never share your passwords, bank details, UPI PIN, OTP or other financial information.</li><li>Only share photos you are comfortable sharing.</li></ul><button className="primary-button" onClick={acceptPrivacyAndStart}>I Agree <CheckCircle2 size={18}/></button><button className="secondary-button" style={{width:'100%',marginTop:10}} onClick={()=>setShowPrivacyNotice(false)}>Cancel</button></div></div>}

    {showSafety && <div className="modal-backdrop" onClick={()=>setShowSafety(false)}><div className="safety-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setShowSafety(false)}><X size={18}/></button><div className="safety-icon"><ShieldCheck size={26}/></div><h2>Keep it kind. Keep it safe.</h2><p>We Talk is intended for adults aged 18 and over.</p><ul><li>Age is self-declared and is not identity-verified.</li><li>Never share passwords, financial details, or your home address.</li><li>Only share photos you're comfortable sharing with a stranger.</li><li>Chat photos are stored privately and shown through temporary access links. Chats are not end-to-end encrypted.</li><li>Leave the conversation whenever you feel uncomfortable.</li></ul><button className="primary-button" onClick={()=>setShowSafety(false)}>Got it <CheckCircle2 size={18}/></button></div></div>}
  </div>
}
