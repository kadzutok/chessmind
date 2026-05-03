'use client'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { ArrowRight, Zap, Brain, BarChart3, Star, Shield, Users, ChevronRight, Trophy } from 'lucide-react'
import { supabase } from '@/lib/supabase'

type Leader = { id: string; username: string; city: string; rating: number; wins: number }


const STEPS = [
  { icon: Zap, title: 'Сыграй партию', desc: 'Мультиплеер по ссылке или против AI. Любой контроль времени.', color: 'var(--accent)' },
  { icon: Brain, title: 'Получи AI-разбор', desc: 'ChessMind AI анализирует твои когнитивные паттерны через язык системного дизайна.', color: 'var(--success)' },
  { icon: BarChart3, title: 'Пройди реплей', desc: 'Интерактивный разбор ключевых решений с параллелями к tech-интервью.', color: 'var(--accent)' },
]
import dynamic from 'next/dynamic'

const ChessMindHero3D = dynamic(() => import('@/components/chess-piece-3d').then(mod => mod.ChessMindHero3D), { 
  ssr: false,
  loading: () => <div style={{ height: '500px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Загрузка 3D...</div>
})

export default function HomePage() {
  const [tick, setTick] = useState(0)
  const [leaders, setLeaders] = useState<Leader[]>([])
  useEffect(() => {
    const t = setInterval(() => setTick(p => p + 1), 2000)
    supabase.from('profiles').select('id,username,city,rating,wins').order('rating', { ascending: false }).limit(5)
      .then(({ data }) => { if (data) setLeaders(data) })
    return () => clearInterval(t)
  }, [])

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Hero */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '120px 24px 80px', overflow: 'hidden' }}>

        <div style={{ position: 'relative', zIndex: 1, maxWidth: '1200px', width: '100%', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '60px', alignItems: 'center' }}>
          
          <div style={{ textAlign: 'left' }}>
            
            <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: '24px' }}>
              Шахматы, которые
              <br />
              <span style={{ color: 'var(--accent)' }}>делают тебя лучше</span>
            </h1>

            <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '580px', marginBottom: '40px', lineHeight: 1.7 }}>
              ChessMind AI анализирует твои решения через язык системного дизайна. Узнай, как ты думаешь под давлением.
            </p>

            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <Link href="/play" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '16px 32px', borderRadius: '14px', fontSize: '16px', fontWeight: 600, textDecoration: 'none', color: '#000', background: 'var(--accent)', transition: 'all 0.2s ease' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.boxShadow = '0 10px 25px -5px rgba(99, 102, 241, 0.4)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLElement).style.boxShadow = 'none' }}>
                Начать бесплатно
                <ArrowRight size={18} />
              </Link>
              <Link href="/leaderboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '16px 28px', borderRadius: '14px', fontSize: '16px', fontWeight: 500, textDecoration: 'none', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', transition: 'all 0.2s ease' }}>
                Лидерборд
              </Link>
            </div>

            <p style={{ marginTop: '24px', fontSize: '13px', color: 'var(--text-muted)' }}>3 AI-разбора бесплатно каждую неделю • Без рекламы</p>
          </div>

          <div style={{ position: 'relative', height: '500px', width: '100%' }}>
            <ChessMindHero3D />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '80px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <h2 style={{ fontSize: '2.2rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '16px' }}>Как это работает</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem' }}>Три шага к пониманию своего стиля мышления</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          {STEPS.map((s, i) => (
            <div key={i} className="card hover-lift" style={{ padding: '32px', cursor: 'default' }}>
              <div style={{ width: '52px', height: '52px', background: `${s.color}20`, border: `1px solid ${s.color}40`, borderRadius: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
                <s.icon size={24} style={{ color: s.color }} />
              </div>
              <div style={{ fontSize: '12px', fontWeight: 600, color: s.color, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>ШАГ {i + 1}</div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '12px' }}>{s.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.6 }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Sample AI Analysis Card */}
      <section style={{ padding: '40px 24px 80px', maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '48px' }}>
          <h2 style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '12px' }}>Как выглядит AI-разбор</h2>
          <p style={{ color: 'var(--text-secondary)' }}>Пример анализа после реальной партии</p>
        </div>
        <SampleAnalysisCard />
      </section>

      {/* Leaderboard preview */}
      <section style={{ padding: '40px 24px 80px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h2 style={{ fontSize: '1.8rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '4px' }}>Общий Топ</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Лучшие игроки этой недели</p>
          </div>
          <Link href="/leaderboard" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '14px', color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>
            Все <ChevronRight size={14} />
          </Link>
        </div>
        <div className="card" style={{ overflow: 'hidden' }}>
          {leaders.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Trophy size={32} style={{ margin: '0 auto 8px' }} />
              <div style={{ fontSize: '14px' }}>Станьте первым в рейтинге — сыграйте партию!</div>
            </div>
          ) : leaders.map((u, i) => (
            <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 24px', borderBottom: i < leaders.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.2s ease', cursor: 'pointer' }}
              onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.03)'}
              onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
              <div style={{ width: '28px', textAlign: 'center', fontWeight: 700, fontSize: '0.9rem', color: i < 3 ? 'var(--accent)' : 'var(--text-muted)' }}>
                {`#${i + 1}`}
              </div>
              <div style={{ width: '36px', height: '36px', background: `hsl(${(i * 60 + 240) % 360}, 60%, 30%)`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                {(u.username?.[0] ?? '?').toUpperCase()}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{u.username}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.city}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, color: 'var(--accent)', fontFamily: 'JetBrains Mono, monospace' }}>{u.rating}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{u.wins} побед</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section style={{ padding: '40px 24px 100px', maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '24px', padding: '56px 40px' }}>
          <Trophy size={32} style={{ margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.02em', marginBottom: '16px' }}>
            Готов узнать, как ты думаешь?
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '1.05rem' }}>
            Сыграй первую партию и получи бесплатный AI-анализ своего стиля мышления.
          </p>
          <Link href="/play" style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', padding: '16px 36px', borderRadius: '14px', fontSize: '16px', fontWeight: 600, textDecoration: 'none', color: '#000', background: 'var(--accent)' }}>
            Начать бесплатно <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </div>
  )
}

function SampleAnalysisCard() {
  return (
    <div className="card" style={{ padding: '32px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, right: 0, background: 'var(--accent-glow)', width: '200px', height: '200px', borderRadius: '0 16px 0 200px' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
        <div style={{ background: 'var(--accent)', borderRadius: '8px', padding: '6px 14px', fontSize: '13px', fontWeight: 600, color: '#000', display: 'flex', alignItems: 'center', gap: '6px' }}><Zap size={14} /> Агрессивный тактик</div>
        <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>ChessMind AI анализирует вашу партию...</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
        <div style={{ background: 'var(--accent-glow)', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Сильная сторона</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>Отличное чтение тактических угроз и быстрая реакция на прямые атаки.</div>
        </div>
        <div style={{ background: 'rgba(239,68,68,0.05)', border: '1px solid rgba(239,68,68,0.1)', borderRadius: '12px', padding: '20px' }}>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Зона роста</div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>Долгосрочное стратегическое планирование: задержи действие, оцени сначала.</div>
        </div>
      </div>
      <div style={{ borderLeft: '3px solid #ef4444', paddingLeft: '20px', marginBottom: '16px' }}>
        <div style={{ fontSize: '12px', color: '#ef4444', fontWeight: 600, marginBottom: '6px' }}>ГРУБАЯ ОШИБКА • Ход 27</div>
        <div style={{ fontWeight: 600, marginBottom: '8px' }}>Потеря темпа при эндшпиле</div>
        <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '12px' }}>
          В эндшпиле вы теряете стратегическую нить. Это признак &quot;late-stage fatigue&quot; — когда партия затягивается, качество решений падает.
        </div>
        <div style={{ background: 'var(--accent-glow)', border: '1px solid var(--accent-border)', borderRadius: '10px', padding: '14px 16px', fontSize: '0.88rem', color: 'var(--text-primary)' }}>
          <Shield size={14} style={{ display: 'inline', marginRight: '6px' }} />
          <strong>На интервью:</strong> В конце длинных технических дискуссий детали упускаются, аргументы становятся менее структурированными.
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
        <Link href="/play" style={{ fontSize: '14px', color: 'var(--accent)', textDecoration: 'none', fontWeight: 500 }}>
          Получи свой разбор →
        </Link>
      </div>
    </div>
  )
}
