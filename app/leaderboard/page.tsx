'use client'
import { useState, useEffect, useRef } from 'react'
import { Trophy, Globe, MapPin, Search, Loader2, Flag, ChevronDown, Filter, Brain, Medal, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { CITIES, COUNTRIES } from '@/lib/chess-utils'
import { supabase } from '@/lib/supabase'

type Player = {
  id: string
  username: string
  city: string
  country: string
  rating: number
  games_played: number
  wins: number
}

const SKILL_LEVELS = [
  { label: 'Все уровни', value: 'all', range: [0, 9999] },
  { label: 'Новичок (<1000)', value: 'beginner', range: [0, 1000] },
  { label: 'Средний (1000-1600)', value: 'intermediate', range: [1000, 1600] },
  { label: 'Продвинутый (1600-2100)', value: 'advanced', range: [1600, 2100] },
  { label: 'Эксперт (2100-2400)', value: 'expert', range: [2100, 2400] },
  { label: 'Мастер (>2400)', value: 'master', range: [2400, 9999] },
]

const TITLES = [
  { label: 'Все звания', value: 'all' },
  { label: 'Grandmaster (GM)', value: 'gm', min: 2500 },
  { label: 'International Master (IM)', value: 'im', min: 2400 },
  { label: 'FIDE Master (FM)', value: 'fm', min: 2300 },
  { label: 'Candidate Master (CM)', value: 'cm', min: 2200 },
  { label: 'National Master (NM)', value: 'nm', min: 2100 },
]

const RANKS = [
  { label: 'Все разряды', value: 'all' },
  { label: 'КМС', value: 'kmc' },
  { label: 'I Разряд', value: '1' },
  { label: 'II Разряд', value: '2' },
  { label: 'III Разряд', value: '3' },
]

export default function LeaderboardPage() {
  const [players, setPlayers] = useState<Player[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  
  // Filters state
  const [selectedCity, setSelectedCity] = useState('all')
  const [selectedCountry, setSelectedCountry] = useState('all')
  const [selectedSkill, setSelectedSkill] = useState('all')
  const [selectedTitle, setSelectedTitle] = useState('all')
  const [selectedRank, setSelectedRank] = useState('all')

  // UI state for dropdowns
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null)

  useEffect(() => {
    async function fetchLeaders() {
      setLoading(true)
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, city, country, rating, games_played, wins')
        .order('rating', { ascending: false })
        .limit(100)

      if (!error && data) setPlayers(data)
      setLoading(false)
    }
    fetchLeaders()
  }, [])

  const getRank = (rating: number) => {
    if (rating >= 2500) return 'GM'
    if (rating >= 2400) return 'IM'
    if (rating >= 2300) return 'FM'
    if (rating >= 2200) return 'CM'
    if (rating >= 2100) return 'NM'
    if (rating >= 1800) return 'КМС'
    if (rating >= 1400) return 'I'
    if (rating >= 1000) return 'II'
    return 'None'
  }

  const filtered = players.filter(p => {
    const matchSearch = !search || p.username?.toLowerCase().includes(search.toLowerCase())
    const matchCity = selectedCity === 'all' || p.city === selectedCity
    const matchCountry = selectedCountry === 'all' || p.country === selectedCountry
    
    const skill = SKILL_LEVELS.find(s => s.value === selectedSkill)
    const matchSkill = !skill || (p.rating >= skill.range[0] && p.rating < skill.range[1])

    const titleObj = TITLES.find(t => t.value === selectedTitle)
    const matchTitle = !titleObj || selectedTitle === 'all' || (p.rating >= (titleObj as any).min)

    const matchRank = selectedRank === 'all' || getRank(p.rating).toLowerCase() === selectedRank.toLowerCase()

    return matchSearch && matchCity && matchCountry && matchSkill && matchTitle && matchRank
  })

  const Dropdown = ({ label, options, value, onSelect, id, icon: Icon }: any) => {
    const isOpen = activeDropdown === id
    const selectedOption = options.find((o: any) => (o.value || o) === value)
    const displayLabel = selectedOption?.label || selectedOption || label

    return (
      <div style={{ position: 'relative', flex: 1, minWidth: '140px' }}>
        <button
          onClick={() => setActiveDropdown(isOpen ? null : id)}
          style={{
            width: '100%',
            padding: '14px 18px',
            borderRadius: '16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            cursor: 'pointer',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            background: isOpen ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
            border: isOpen ? '1px solid var(--accent)' : '1px solid rgba(255,255,255,0.08)',
            color: value !== 'all' && value !== '' ? 'var(--accent)' : 'white',
            backdropFilter: 'blur(10px)',
            boxShadow: isOpen ? '0 0 20px rgba(99,102,241,0.2)' : 'none'
          }}
          className="hover:bg-white/5"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', fontWeight: 700 }}>
            {Icon && <Icon size={16} className={value !== 'all' ? 'text-indigo-400' : 'text-white/40'} />}
            <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{displayLabel}</span>
          </div>
          <ChevronDown size={14} style={{ opacity: 0.5, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s ease' }} />
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              style={{
                position: 'absolute',
                top: 'calc(100% + 10px)',
                left: 0,
                right: 0,
                background: 'rgba(20, 20, 20, 0.9)',
                backdropFilter: 'blur(30px)',
                borderRadius: '20px',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: '10px',
                zIndex: 1000,
                maxHeight: '350px',
                overflowY: 'auto',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              }}
            >
              {options.map((opt: any, i: number) => {
                const val = opt.value || opt
                const lab = opt.label || opt
                const isSelected = value === val
                return (
                  <button
                    key={i}
                    onClick={() => {
                      onSelect(val)
                      setActiveDropdown(null)
                    }}
                    style={{
                      width: '100%',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      textAlign: 'left',
                      fontSize: '13px',
                      fontWeight: isSelected ? 700 : 500,
                      color: isSelected ? 'var(--accent)' : 'rgba(255,255,255,0.7)',
                      background: isSelected ? 'rgba(99,102,241,0.1)' : 'transparent',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                    className="hover:bg-white/5 hover:text-white"
                  >
                    {lab}
                    {isSelected && <Check size={14} />}
                  </button>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', padding: '120px 24px 80px', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '60px' }}>
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '16px', padding: '8px 20px', borderRadius: '100px', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' }}
        >
          <Trophy size={16} fill="currentColor" />
          <span style={{ fontSize: '12px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.2em' }}>World Ranking</span>
        </motion.div>
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontSize: '4.5rem', fontWeight: 900, letterSpacing: '-0.06em', marginBottom: '16px', lineHeight: 1 }}
        >
          Мировая <span style={{ color: 'var(--accent)', position: 'relative' }}>
            Элита
            <svg style={{ position: 'absolute', bottom: '-10px', left: 0, width: '100%', height: '10px' }} viewBox="0 0 100 10" preserveAspectRatio="none">
              <path d="M0 5 Q 25 0, 50 5 T 100 5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
          </span>
        </motion.h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', fontWeight: 500 }}>Сильнейшие игроки на платформе ChessMind</p>
      </div>

      {/* Glass Filter Bar */}
      <div 
        className="relative overflow-hidden"
        style={{ 
          background: 'rgba(255, 255, 255, 0.02)', 
          backdropFilter: 'blur(40px)', 
          borderRadius: '32px', 
          border: '1px solid rgba(255, 255, 255, 0.1)',
          padding: '32px',
          marginBottom: '40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '24px',
          boxShadow: '0 20px 40px rgba(0,0,0,0.4), inset 0 0 0 1px rgba(255,255,255,0.05)',
        }}
      >
        <div className="absolute top-0 left-1/4 w-1/2 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/10 blur-[100px] rounded-full" />
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-purple-500/10 blur-[100px] rounded-full" />
        {/* Search */}
        <div style={{ position: 'relative', width: '100%' }}>
          <Search size={20} style={{ position: 'absolute', left: '20px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.3)' }} />
          <input 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Поиск по имени или логину..."
            style={{ 
              width: '100%', 
              padding: '18px 24px 18px 56px', 
              borderRadius: '20px', 
              background: 'rgba(0,0,0,0.3)', 
              border: '1px solid rgba(255,255,255,0.05)', 
              color: 'white', 
              fontSize: '16px', 
              fontWeight: 500,
              outline: 'none',
              transition: 'all 0.3s ease'
            }}
            onFocus={e => (e.currentTarget.style.borderColor = 'var(--accent)')}
            onBlur={e => (e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)')}
          />
        </div>

        {/* Dropdowns Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '16px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', paddingLeft: '4px' }}>Уровень</span>
            <Dropdown 
              label="Skill Level" 
              options={SKILL_LEVELS} 
              value={selectedSkill} 
              onSelect={setSelectedSkill} 
              id="skill"
              icon={Brain}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', paddingLeft: '4px' }}>Звание</span>
            <Dropdown 
              label="Title" 
              options={TITLES} 
              value={selectedTitle} 
              onSelect={setSelectedTitle} 
              id="title"
              icon={Medal}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', paddingLeft: '4px' }}>Разряд</span>
            <Dropdown 
              label="Rank" 
              options={RANKS} 
              value={selectedRank} 
              onSelect={setSelectedRank} 
              id="rank"
              icon={Trophy}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', paddingLeft: '4px' }}>Страна</span>
            <Dropdown 
              label="Country" 
              options={['all', ...COUNTRIES]} 
              value={selectedCountry} 
              onSelect={setSelectedCountry} 
              id="country"
              icon={Globe}
            />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', paddingLeft: '4px' }}>Город</span>
            <Dropdown 
              label="City" 
              options={['all', ...CITIES]} 
              value={selectedCity} 
              onSelect={setSelectedCity} 
              id="city"
              icon={MapPin}
            />
          </div>
        </div>
      </div>

      {/* Players Table */}
      <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '70px 1fr 140px 100px 100px', gap: '16px', padding: '20px 32px', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.15em', fontWeight: 800 }}>
          <span>Место</span>
          <span>Игрок</span>
          <span style={{ textAlign: 'right' }}>Рейтинг</span>
          <span style={{ textAlign: 'right' }}>Игры</span>
          <span style={{ textAlign: 'right' }}>Победы</span>
        </div>

        {loading ? (
          <div style={{ padding: '100px', textAlign: 'center', color: 'var(--text-muted)' }}>
            <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto 16px', color: 'var(--accent)' }} />
            <div style={{ fontSize: '14px', fontWeight: 500 }}>Синхронизация данных...</div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '100px 48px', textAlign: 'center' }}>
            <Filter size={48} style={{ margin: '0 auto 20px', color: 'rgba(255,255,255,0.05)' }} />
            <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>Никого не нашли</div>
            <p style={{ color: 'var(--text-muted)', maxWidth: '300px', margin: '0 auto' }}>Попробуйте сбросить фильтры или изменить поисковый запрос</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {filtered.map((player, i) => (
              <motion.div 
                key={player.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '70px 1fr 140px 100px 100px', 
                  gap: '16px', 
                  padding: '16px 32px', 
                  borderBottom: i < filtered.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none', 
                  alignItems: 'center', 
                  transition: 'all 0.2s', 
                  cursor: 'pointer' 
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.02)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <div style={{ 
                    width: '32px', 
                    height: '32px', 
                    borderRadius: '8px', 
                    background: i === 0 ? 'rgba(245,158,11,0.15)' : i === 1 ? 'rgba(156,163,175,0.15)' : i === 2 ? 'rgba(180,83,9,0.15)' : 'transparent',
                    color: i === 0 ? '#f59e0b' : i === 1 ? '#9ca3af' : i === 2 ? '#b45309' : 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '14px'
                  }}>
                    {i < 3 ? <Medal size={16} /> : `#${i + 1}`}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: `linear-gradient(135deg, hsl(${(i * 47 + 220) % 360}, 60%, 40%), hsl(${(i * 47 + 260) % 360}, 60%, 20%))`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: 800, color: 'white', flexShrink: 0, border: '2px solid rgba(255,255,255,0.1)', boxShadow: '0 8px 16px rgba(0,0,0,0.2)' }}>
                    {(player.username?.[0] ?? '?').toUpperCase()}
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'white' }}>{player.username}</span>
                      <span style={{ padding: '2px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', fontSize: '10px', fontWeight: 700, color: 'var(--accent)', border: '1px solid rgba(99,102,241,0.2)' }}>
                        {getRank(player.rating)}
                      </span>
                    </div>
                    {(player.city || player.country) && (
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MapPin size={10} /> {[player.city, player.country].filter(Boolean).join(', ')}
                      </div>
                    )}
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 900, fontFamily: 'JetBrains Mono, monospace', fontSize: '1.2rem', color: 'var(--accent)', textShadow: '0 0 20px var(--accent-glow)' }}>
                    {player.rating}
                  </div>
                </div>

                <div style={{ textAlign: 'right', fontSize: '0.95rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{player.games_played}</div>
                
                <div style={{ textAlign: 'right' }}>
                  <div style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '4px', 
                    padding: '4px 10px', 
                    borderRadius: '8px', 
                    background: 'rgba(34,197,94,0.1)', 
                    color: '#22c55e', 
                    fontSize: '0.9rem', 
                    fontWeight: 700 
                  }}>
                    {player.wins}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <style jsx global>{`
        .glass-button:hover {
          background: rgba(255, 255, 255, 0.05) !important;
          border-color: rgba(255, 255, 255, 0.2) !important;
        }
      `}</style>
    </div>
  )
}
