'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Users, Bot, Search, Zap, X, Trophy, Swords, Clock, ArrowRight } from 'lucide-react'
import { generateRoomId, TIME_CONTROLS } from '@/lib/chess-utils'
import { useToast } from '@/components/ui/Toast'
import { supabase } from '@/lib/supabase'
import { useGameTheme, BOARD_COLORS, getCustomPieces } from '@/lib/theme-context'

const Chessboard = dynamic(() => import('react-chessboard').then(m => m.Chessboard), { ssr: false })

export default function PlayPage() {
  const [roomId, setRoomId] = useState('')
  const [timeControl, setTimeControl] = useState(300)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [matchmaking, setMatchmaking] = useState(false)
  const [matchmakingTime, setMatchmakingTime] = useState(0)
  const [activeTab, setActiveTab] = useState<'online' | 'bot' | 'friend'>('online')
  const [preferredColor, setPreferredColor] = useState<'white' | 'black' | 'random'>('white')
  const { showToast } = useToast()
  const router = useRouter()
  const { boardTheme, pieceTheme } = useGameTheme()
  const boardColors = BOARD_COLORS[boardTheme]

  useEffect(() => {
    async function init() {
      const { data: { session } } = await supabase.auth.getSession()
      setIsAuthenticated(!!session)
      setUser(session?.user ?? null)
      
      if (session?.user) {
        const { data } = await supabase
          .from('profiles')
          .select('rating, wins, games_played')
          .eq('id', session.user.id)
          .single()
        if (data) setUserProfile(data)
      }
    }
    init()
  }, [])

  useEffect(() => {
    if (!matchmaking) { setMatchmakingTime(0); return }
    const interval = setInterval(() => setMatchmakingTime(t => t + 1), 1000)
    return () => clearInterval(interval)
  }, [matchmaking])

  const createRoom = () => {
    if (!isAuthenticated) {
      showToast('Войдите в аккаунт для создания игры', 'warning')
      return
    }
    const id = generateRoomId()
    let color = preferredColor
    if (color === 'random') {
      color = Math.random() > 0.5 ? 'white' : 'black'
    }
    router.push(`/play/${id}?color=${color}&tc=${timeControl}`)
  }

  const findRandomMatch = async () => {
    if (!isAuthenticated || !user) {
      showToast('Войдите в аккаунт для поиска игры', 'warning')
      return
    }
    setMatchmaking(true)
    const userId = user.id
    const username = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Игрок'

    // Enable self: true so the sender also receives its own broadcast
    const lobbyChannel = supabase.channel(`lobby:tc:${timeControl}`, {
      config: {
        presence: { key: userId },
        broadcast: { self: true }
      }
    })
    ;(window as any).__matchSub = lobbyChannel

    lobbyChannel.on('presence', { event: 'sync' }, () => {
      const state = lobbyChannel.presenceState()
      const players = Object.entries(state)
        .map(([uid, arr]: [string, any]) => ({ uid, joined_at: arr[0].joined_at }))
        .sort((a, b) => a.joined_at - b.joined_at)

      // Only the second player (black) sends the match — but self:true means they'll also receive it
      if (players.length >= 2 && players[1].uid === userId) {
        const isWhite = Math.random() > 0.5
        const whiteIdx = isWhite ? 0 : 1
        const blackIdx = isWhite ? 1 : 0
        const newRoomId = Math.random().toString(36).substring(2, 8).toUpperCase()
        lobbyChannel.send({
          type: 'broadcast', event: 'match_found',
          payload: { roomId: newRoomId, whiteId: players[whiteIdx].uid, blackId: players[blackIdx].uid }
        })
      }
    })

    // Both players (including the sender thanks to self: true) navigate here
    lobbyChannel.on('broadcast', { event: 'match_found' }, ({ payload }: any) => {
      if (payload.whiteId === userId || payload.blackId === userId) {
        const color = payload.whiteId === userId ? 'white' : 'black'
        setMatchmaking(false)
        lobbyChannel.unsubscribe()
        delete (window as any).__matchSub
        router.push(`/play/${payload.roomId}?color=${color}&tc=${timeControl}`)
      }
    })

    lobbyChannel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await lobbyChannel.track({ username, joined_at: Date.now() })
      }
    })
  }

  const cancelMatchmaking = () => {
    setMatchmaking(false)
    const sub = (window as any).__matchSub
    if (sub) { sub.unsubscribe(); delete (window as any).__matchSub }
  }

  return (
    <div style={{ minHeight: '100vh', padding: '100px 24px 40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '1100px', display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '40px', background: 'var(--bg-card)', borderRadius: '24px', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)' }}>
        
        {/* Left Side: Visual Board */}
        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '500px', filter: matchmaking ? 'blur(4px)' : 'none', transition: 'all 0.5s' }}>
             <Chessboard 
                position="start" 
                customDarkSquareStyle={{ backgroundColor: boardColors.dark }}
                customLightSquareStyle={{ backgroundColor: boardColors.light }}
                arePiecesDraggable={false}
                customPieces={getCustomPieces(pieceTheme)}
             />
          </div>
          {matchmaking && (
             <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', zIndex: 10 }}>
                <div style={{ width: '60px', height: '60px', borderRadius: '50%', border: '3px solid var(--accent)', borderTopColor: 'transparent', animation: 'spin 1s linear infinite' }} />
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.2rem', fontWeight: 700 }}>Поиск соперника...</div>
                  <div style={{ color: 'var(--accent)', fontWeight: 600, marginTop: '4px' }}>{matchmakingTime}с</div>
                </div>
                <button onClick={cancelMatchmaking} style={{ padding: '10px 20px', borderRadius: '12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', cursor: 'pointer', fontWeight: 600 }}>Отмена</button>
             </div>
          )}
        </div>

        {/* Right Side: Play Menu */}
        <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', gap: '24px', borderLeft: '1px solid var(--border)' }}>
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>Играть в шахматы</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Выберите режим и начните партию</p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Online Tab */}
            <div onClick={() => setActiveTab('online')} style={{ padding: '16px 20px', borderRadius: '16px', background: activeTab === 'online' ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${activeTab === 'online' ? 'var(--accent)' : 'var(--border)'}`, cursor: 'pointer', transition: 'all 0.2s' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: activeTab === 'online' ? '16px' : '0' }}>
                <div style={{ color: activeTab === 'online' ? 'var(--accent)' : 'var(--text-secondary)' }}><Zap size={24} /></div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>Играть онлайн</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Против реальных людей</div>
                </div>
              </div>
              {activeTab === 'online' && (
                <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                   <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                      {TIME_CONTROLS.map(tc => (
                        <button key={tc.value} onClick={(e) => { e.stopPropagation(); setTimeControl(tc.value) }}
                          style={{ padding: '8px 16px', borderRadius: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer', background: timeControl === tc.value ? 'var(--accent)' : 'rgba(255,255,255,0.05)', border: 'none', color: timeControl === tc.value ? '#000' : 'var(--text-secondary)', transition: 'all 0.2s' }}>
                          {tc.label}
                        </button>
                      ))}
                   </div>
                   <button onClick={(e) => { e.stopPropagation(); findRandomMatch() }} style={{ width: '100%', padding: '14px', borderRadius: '12px', background: 'var(--accent)', color: '#000', fontWeight: 700, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                     <Search size={18} /> Найти игру
                   </button>
                </div>
              )}
            </div>

            {/* Bots Tab */}
            <div onClick={() => setActiveTab('bot')} style={{ padding: '16px 20px', borderRadius: '16px', background: activeTab === 'bot' ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${activeTab === 'bot' ? 'var(--accent)' : 'var(--border)'}`, cursor: 'pointer', transition: 'all 0.2s' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: activeTab === 'bot' ? '16px' : '0' }}>
                <div style={{ color: activeTab === 'bot' ? 'var(--accent)' : 'var(--text-secondary)' }}><Bot size={24} /></div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>Против AI</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Тренировка со Stockfish</div>
                </div>
              </div>
              {activeTab === 'bot' && (
                <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    {[
                      { id: 'white', label: 'Белые', icon: '⚪' },
                      { id: 'random', label: 'Случайно', icon: '🌓' },
                      { id: 'black', label: 'Черные', icon: '⚫' },
                    ].map(c => (
                      <button key={c.id} 
                        onClick={(e) => { e.stopPropagation(); setPreferredColor(c.id as any) }}
                        style={{ 
                          flex: 1, padding: '8px', borderRadius: '10px', 
                          background: preferredColor === c.id ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${preferredColor === c.id ? 'var(--accent)' : 'var(--border)'}`,
                          color: preferredColor === c.id ? 'var(--accent)' : 'var(--text-secondary)',
                          cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px'
                        }}>
                        <span style={{ fontSize: '16px' }}>{c.icon}</span>
                        <span style={{ fontSize: '10px', fontWeight: 600 }}>{c.label}</span>
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    {[
                      { label: 'Новичок', depth: 2, color: '#22c55e' },
                      { label: 'Любитель', depth: 5, color: '#f59e0b' },
                      { label: 'Опытный', depth: 10, color: '#ef4444' },
                      { label: 'Мастер', depth: 18, color: '#8b5cf6' },
                    ].map(l => (
                      <button key={l.depth} onClick={(e) => { 
                        e.stopPropagation(); 
                        let color = preferredColor;
                        if (color === 'random') color = Math.random() > 0.5 ? 'white' : 'black';
                        router.push(`/play/ai?depth=${l.depth}&tc=${timeControl}&color=${color}`) 
                      }}
                        style={{ padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'var(--text-primary)', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: l.color }} />
                        <span style={{ fontSize: '13px', fontWeight: 500 }}>{l.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Friend Tab */}
            <div onClick={() => setActiveTab('friend')} style={{ padding: '16px 20px', borderRadius: '16px', background: activeTab === 'friend' ? 'rgba(99,102,241,0.1)' : 'rgba(255,255,255,0.03)', border: `1px solid ${activeTab === 'friend' ? 'var(--accent)' : 'var(--border)'}`, cursor: 'pointer', transition: 'all 0.2s' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: activeTab === 'friend' ? '16px' : '0' }}>
                <div style={{ color: activeTab === 'friend' ? 'var(--accent)' : 'var(--text-secondary)' }}><Users size={24} /></div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>С другом</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Пригласи по ссылке</div>
                </div>
              </div>
              {activeTab === 'friend' && (
                <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
                    {[
                      { id: 'white', label: 'Белые', icon: '⚪' },
                      { id: 'random', label: 'Случайно', icon: '🌓' },
                      { id: 'black', label: 'Черные', icon: '⚫' },
                    ].map(c => (
                      <button key={c.id} 
                        onClick={(e) => { e.stopPropagation(); setPreferredColor(c.id as any) }}
                        style={{ 
                          flex: 1, padding: '12px 8px', borderRadius: '12px', 
                          background: preferredColor === c.id ? 'rgba(99,102,241,0.2)' : 'rgba(255,255,255,0.03)',
                          border: `1px solid ${preferredColor === c.id ? 'var(--accent)' : 'var(--border)'}`,
                          color: preferredColor === c.id ? 'var(--accent)' : 'var(--text-secondary)',
                          cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px'
                        }}>
                        <span style={{ fontSize: '18px' }}>{c.icon}</span>
                        <span style={{ fontSize: '11px', fontWeight: 600 }}>{c.label}</span>
                      </button>
                    ))}
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); createRoom() }} style={{ width: '100%', padding: '14px', borderRadius: '12px', background: 'var(--accent)', color: '#000', fontWeight: 700, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                     <Swords size={18} /> Создать комнату
                   </button>
                </div>
              )}
            </div>
          </div>

          {isAuthenticated && userProfile && (
            <div style={{ marginTop: 'auto', padding: '20px', background: 'rgba(99,102,241,0.05)', borderRadius: '16px', border: '1px solid rgba(99,102,241,0.1)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                <Trophy size={16} style={{ color: 'var(--accent)' }} />
                <span style={{ fontSize: '13px', fontWeight: 600 }}>Ваш рейтинг: {userProfile.rating}</span>
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Побед: {userProfile.wins} • Поражений: {userProfile.games_played - userProfile.wins}
              </div>
            </div>
          )}

          {!isAuthenticated && (
            <div style={{ marginTop: 'auto', padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '16px', border: '1px solid var(--border)', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Войдите, чтобы отслеживать прогресс</div>
              <button onClick={() => router.push('/pricing')} style={{ background: 'none', border: 'none', color: 'var(--accent)', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}>Подробнее о рейтинге</button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  )
}
