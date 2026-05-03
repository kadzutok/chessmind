'use client'
import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import { useRouter, useParams } from 'next/navigation'
import { MapPin, Trophy, BarChart3, Zap, Brain, History, Loader2, UserX, Handshake, X, Save, Edit2 } from 'lucide-react'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'
import { CITIES, COUNTRIES } from '@/lib/chess-utils'
import { useToast } from '@/components/ui/Toast'

import type { CognitiveProfile } from '@/lib/supabase'
import { supabase } from '@/lib/supabase'



type Profile = {
  id: string
  username: string
  city: string
  country: string
  rating: number
  games_played: number
  wins: number
  is_pro: boolean
  thinking_style: string
  cognitive_profile: CognitiveProfile
}

type RecentGame = {
  id: string
  result: string
  won: boolean
  draw: boolean
  opponent_username: string
  rating_change: number
  created_at: string
}

const DEFAULT_COGNITIVE: CognitiveProfile = {
  riskTaking: 50, patience: 50, creativity: 50, pressureHandling: 50, strategicDepth: 50
}

export default function ProfilePage() {
  const router = useRouter()
  const params = useParams()
  const username = params.username as string
  const { showToast } = useToast()
  
  const [profile, setProfile] = useState<Profile | null>(null)
  const [recentGames, setRecentGames] = useState<RecentGame[]>([])
  const [loading, setLoading] = useState(true)
  const [isOwnProfile, setIsOwnProfile] = useState(false)
  

  
  // Edit mode state
  const [isEditing, setIsEditing] = useState(false)
  const [editForm, setEditForm] = useState({
    username: '',
    city: '',
    country: ''
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    async function fetchProfile() {
      setLoading(true)
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(username)
      const { data: { session } } = await supabase.auth.getSession()

      let fetchedProfile: Profile | null = null

      if (username === 'me' || isUUID || (session?.user && session.user.id === username)) {
        const userId = (isUUID || username !== 'me') ? username : session?.user?.id
        if (userId) {
          const { data } = await supabase.from('profiles').select('*').eq('id', userId).single()
          if (data) {
            fetchedProfile = data
          } else if (session?.user && session.user.id === userId) {
            fetchedProfile = {
              id: session.user.id,
              username: session.user.user_metadata?.full_name || session.user.email?.split('@')[0] || 'Игрок',
              city: '', country: '', rating: 1200, games_played: 0, wins: 0,
              is_pro: false, thinking_style: '', cognitive_profile: DEFAULT_COGNITIVE,
            }
          }
        }
      } else {
        const { data } = await supabase.from('profiles').select('*').eq('username', username).single()
        if (data) fetchedProfile = data
      }

      setProfile(fetchedProfile)
      if (fetchedProfile && session?.user && fetchedProfile.id === session.user.id) {
        setIsOwnProfile(true)
        setEditForm({
          username: fetchedProfile.username || '',
          city: fetchedProfile.city || '',
          country: fetchedProfile.country || ''
        })
      }

      // Load recent games for this profile
      if (fetchedProfile) {
        const pid = fetchedProfile.id
        const { data: gamesData } = await supabase
          .from('games')
          .select('id, result, white_player_id, black_player_id, created_at, game_mode')
          .or(`white_player_id.eq.${pid},black_player_id.eq.${pid}`)
          .order('created_at', { ascending: false })
          .limit(10)

        if (gamesData && gamesData.length > 0) {
          const formatted = gamesData.map((g: any) => {
            const isWhite = g.white_player_id === pid
            const myColor = isWhite ? 'white' : 'black'
            const won = g.result === myColor
            const draw = g.result === 'draw'
            const ratingChange = won ? 15 : draw ? 0 : -10
            return {
              id: g.id,
              result: g.result,
              won,
              draw,
              opponent_username: g.game_mode === 'vs_ai' ? 'Stockfish' : (isWhite ? 'Соперник (чёрные)' : 'Соперник (белые)'),
              rating_change: ratingChange,
              created_at: g.created_at,
            }
          })
          setRecentGames(formatted)
        }
      }

      setLoading(false)
    }
    fetchProfile()
  }, [username])

  async function handleSave() {
    if (!profile) return
    setSaving(true)
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          username: editForm.username,
          city: editForm.city,
          country: editForm.country,
          updated_at: new Date().toISOString()
        })
        .eq('id', profile.id)

      if (error) {
        if (error.code === '23505') {
          showToast('Этот никнейм уже занят', 'error')
        } else {
          showToast('Ошибка при сохранении', 'error')
        }
      } else {
        showToast('Профиль обновлен', 'success')
        setIsEditing(false)
        setProfile({ ...profile, ...editForm })
        
        // If username changed, redirect to new profile URL
        if (editForm.username !== profile.username) {
          router.push(`/profile/${editForm.username}`)
        }
      }
    } catch (err) {
      showToast('Произошла ошибка', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          <Loader2 size={36} className="animate-spin" style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
          <div>Загрузка профиля...</div>
        </div>
      </div>
    )
  }

  if (!profile) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <UserX size={48} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
          <h1 style={{ fontWeight: 700, marginBottom: '8px' }}>Игрок не найден</h1>
          <p style={{ color: 'var(--text-muted)' }}>Пользователь <b>{username}</b> не зарегистрирован</p>
        </div>
      </div>
    )
  }

  const cognitiveProfile = profile.cognitive_profile || DEFAULT_COGNITIVE
  const winRate = profile.games_played > 0 ? Math.round((profile.wins / profile.games_played) * 100) : 0


  const radarData = [
    { subject: 'Риск', value: cognitiveProfile.riskTaking },
    { subject: 'Терпение', value: cognitiveProfile.patience },
    { subject: 'Креативность', value: cognitiveProfile.creativity },
    { subject: 'Давление', value: cognitiveProfile.pressureHandling },
    { subject: 'Стратегия', value: cognitiveProfile.strategicDepth },
  ]

  return (
    <div style={{ minHeight: '100vh', padding: '100px 24px 60px', maxWidth: '960px', margin: '0 auto' }}>
      {/* Profile header */}
      <div className="card" style={{ padding: '36px', marginBottom: '24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: 0, right: 0, width: '300px', height: '200px', background: 'radial-gradient(ellipse, rgba(99,102,241,0.08) 0%, transparent 70%)' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 800, color: 'white', flexShrink: 0, boxShadow: '0 0 30px rgba(99,102,241,0.3)' }}>
            {profile.username?.[0]?.toUpperCase() ?? '?'}
          </div>
          <div style={{ flex: 1 }}>
            {isEditing ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', maxWidth: '300px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px', display: 'block' }}>Никнейм</label>
                  <input 
                    value={editForm.username} 
                    onChange={e => setEditForm({ ...editForm, username: e.target.value })}
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: 'white', outline: 'none' }}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px', display: 'block' }}>Город</label>
                    <select 
                      value={editForm.city} 
                      onChange={e => setEditForm({ ...editForm, city: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'white', outline: 'none', cursor: 'pointer', appearance: 'none' }}
                    >
                      <option value="" style={{ background: '#000' }}>Не указан</option>
                      {CITIES.map(c => <option key={c} value={c} style={{ background: '#000' }}>{c}</option>)}
                      {!CITIES.includes(editForm.city) && editForm.city && <option value={editForm.city} style={{ background: '#000' }}>{editForm.city}</option>}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '4px', display: 'block', fontWeight: 600 }}>Страна</label>
                    <select 
                      value={editForm.country} 
                      onChange={e => setEditForm({ ...editForm, country: e.target.value })}
                      style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', background: 'var(--bg-card)', border: '1px solid var(--border)', color: 'white', outline: 'none', cursor: 'pointer', appearance: 'none' }}
                    >
                      <option value="" style={{ background: '#000' }}>Не указана</option>
                      {COUNTRIES.map(c => <option key={c} value={c} style={{ background: '#000' }}>{c}</option>)}
                      {!COUNTRIES.includes(editForm.country) && editForm.country && <option value={editForm.country} style={{ background: '#000' }}>{editForm.country}</option>}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  <button 
                    onClick={handleSave} 
                    disabled={saving}
                    style={{ flex: 1, padding: '8px', borderRadius: '8px', background: 'var(--accent)', color: '#000', border: 'none', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                  >
                    {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Сохранить
                  </button>
                  <button 
                    onClick={() => setIsEditing(false)} 
                    style={{ padding: '8px 12px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-secondary)', border: '1px solid var(--border)', cursor: 'pointer' }}
                  >
                    Отмена
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <h1 style={{ fontSize: '1.8rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{profile.username}</h1>
                  {profile.is_pro && (
                    <span className="pro-badge" style={{ padding: '3px 10px', borderRadius: '100px', fontSize: '11px', fontWeight: 700, color: '#fff', letterSpacing: '0.05em' }}>PRO</span>
                  )}
                  {isOwnProfile && (
                    <button 
                      onClick={() => setIsEditing(true)}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px', display: 'flex', transition: 'color 0.2s' }}
                      onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = 'var(--accent)'}
                      onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-muted)'}
                    >
                      <Edit2 size={16} />
                    </button>
                  )}
                </div>
                {(profile.city || profile.country) && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '14px' }}>
                    <MapPin size={13} /> {[profile.city, profile.country].filter(Boolean).join(', ')}
                  </div>
                )}
              </>
            )}
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '3rem', fontWeight: 800, color: '#6366f1', fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>{profile.rating}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '4px' }}>Рейтинг</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginTop: '28px', paddingTop: '28px', borderTop: '1px solid var(--border)' }}>
          {[
            { label: 'Партий', value: profile.games_played, icon: BarChart3 },
            { label: 'Побед', value: profile.wins, icon: Trophy, color: '#22c55e' },
            { label: 'Победных %', value: `${winRate}%`, icon: Zap, color: '#f59e0b' },
            { label: 'Стиль', value: profile.thinking_style ? profile.thinking_style : '—', isText: true },
          ].map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: i === 3 ? '0.85rem' : '1.6rem', fontWeight: 700, color: stat.color || 'var(--text-primary)', fontFamily: i < 3 ? 'JetBrains Mono, monospace' : 'inherit', marginBottom: '4px' }}>
                {stat.value}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        {/* Thinking patterns radar */}
        <div className="card" style={{ padding: '28px' }}>
          <h2 style={{ fontWeight: 700, marginBottom: '4px' }}>Паттерны мышления</h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px' }}>На основе AI-анализа последних партий</p>
          {profile.games_played === 0 ? (
            <div style={{ height: '240px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center' }}>
              <div>
                <Brain size={32} style={{ margin: '0 auto 8px', color: 'var(--text-muted)' }} />
                Сыграйте партию чтобы<br />получить AI-профиль
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.06)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} />
                <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
              </RadarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Game history */}
        <div className="card" style={{ padding: '28px' }}>
          <h2 style={{ fontWeight: 700, marginBottom: '20px' }}>История партий</h2>
          {recentGames.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '180px', color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center' }}>
              <History size={32} style={{ marginBottom: '8px' }} />
              Партий пока нет.<br />Сыграйте первую игру!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {recentGames.map((game, i) => {
                const { won, draw } = game
                return (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.025)', transition: 'background 0.15s', cursor: 'pointer' }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)'}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.025)'}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: won ? 'rgba(34,197,94,0.15)' : draw ? 'rgba(99,102,241,0.15)' : 'rgba(239,68,68,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {won ? <Trophy size={16} color="#22c55e" /> : draw ? <Handshake size={16} color="#6366f1" /> : <X size={16} color="#ef4444" />}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '14px', fontWeight: 500 }}>vs {game.opponent_username}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(game.created_at).toLocaleDateString('ru')}</div>
                    </div>
                    <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', fontWeight: 600, color: game.rating_change > 0 ? '#22c55e' : game.rating_change < 0 ? '#ef4444' : 'var(--text-muted)' }}>
                      {game.rating_change > 0 ? '+' : ''}{game.rating_change}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

