'use client'
import { useState } from 'react'
import { Check, X, Zap, Users, Shield } from 'lucide-react'

const FREE_FEATURES = [
  '3 AI-разбора в неделю',
  'Мультиплеер по ссылке',
  'Базовый лидерборд',
  'История 10 партий',
]

const PRO_FEATURES = [
  'Безлимитный AI-разбор',
  'Полный режим "Реплей решений"',
  'Детальный когнитивный отчёт (PDF)',
  'Приватные лиги с командой',
  'Приоритетный анализ (быстрее)',
  'Бейдж PRO в лидерборде',
]


export default function PricingPage() {
  const [upgradeOpen, setUpgradeOpen] = useState(false)
  const [annual, setAnnual] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleCheckout = async () => {
    setLoading(true)
    setErrorMsg('')
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId: 'pro', isAnnual: annual })
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to create checkout session')
      }
      if (data.url) {
        window.location.href = data.url
      }
    } catch (err: any) {
      setErrorMsg(err.message)
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', padding: '100px 24px 80px' }}>
      <div style={{ textAlign: 'center', marginBottom: '56px' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '100px', padding: '6px 16px', marginBottom: '20px', fontSize: '13px', color: 'var(--text-primary)' }}>
          <Zap size={12} fill="currentColor" />
          Простые и прозрачные цены
        </div>
        <h1 style={{ fontSize: '3rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '16px' }}>
          Инвестируй в своё <span>мышление</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '500px', margin: '0 auto 32px' }}>
          Начни бесплатно. Переходи на Pro, когда будешь готов.
        </p>

        {/* Annual toggle */}
        <div style={{ display: 'inline-flex', alignItems: 'center', background: 'rgba(255,255,255,0.04)', borderRadius: '12px', padding: '4px' }}>
          <button onClick={() => setAnnual(false)}
            style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: !annual ? 'var(--accent)' : 'transparent', color: !annual ? '#000' : 'var(--text-secondary)', transition: 'all 0.2s' }}>
            Ежемесячно
          </button>
          <button onClick={() => setAnnual(true)}
            style={{ padding: '8px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', border: 'none', background: annual ? 'var(--accent)' : 'transparent', color: annual ? '#000' : 'var(--text-secondary)', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px' }}>
            Годовой
            <span style={{ background: annual ? '#000' : 'rgba(255,255,255,0.1)', color: annual ? '#fff' : 'var(--text-primary)', fontSize: '11px', padding: '2px 6px', borderRadius: '100px' }}>-20%</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', maxWidth: '1000px', margin: '0 auto' }}>
        {/* Free */}
        <PricingCard
          title="Free"
          price="0"
          period="навсегда"
          description="Для начала пути"
          features={FREE_FEATURES}
          cta="Начать бесплатно"
          href="/play"
          icon={<Shield size={20} />}
        />

        {/* Pro */}
        <PricingCard
          title="Pro"
          price={annual ? '6.40' : '8'}
          period="/мес"
          description="Самый популярный"
          features={PRO_FEATURES}
          cta="Upgrade to Pro"
          onClick={() => setUpgradeOpen(true)}
          highlighted
          badge="Популярный"
          icon={<Zap size={20} />}
        />

      </div>

      {/* FAQ */}
      <div style={{ maxWidth: '640px', margin: '72px auto 0', textAlign: 'center' }}>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 700, marginBottom: '32px' }}>Часто задаваемые вопросы</h2>
        {[
          { q: 'Могу ли я отменить в любой момент?', a: 'Да, без штрафов и скрытых платежей. Отмена — одна кнопка в настройках.' },
          { q: 'Как работает бесплатный лимит?', a: 'Вы получаете 3 AI-разбора в неделю. Счётчик сбрасывается каждый понедельник.' },
          { q: 'Есть ли студенческая скидка?', a: 'Да! Напишите нам с университетским email — дадим 50% на Pro.' },
        ].map((f, i) => (
          <div key={i} style={{ marginBottom: '20px', textAlign: 'left', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: '12px', padding: '20px 24px' }}>
            <div style={{ fontWeight: 600, marginBottom: '8px' }}>{f.q}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7 }}>{f.a}</div>
          </div>
        ))}
      </div>

      {/* Upgrade modal */}
      {upgradeOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(8px)', padding: '24px' }}
          onClick={() => !loading && setUpgradeOpen(false)}>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '20px', padding: '40px', maxWidth: '440px', width: '100%', boxShadow: '0 25px 50px rgba(0,0,0,0.5)' }}
            onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Upgrade to Pro</h2>
              <button disabled={loading} onClick={() => setUpgradeOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '4px' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '24px', marginBottom: '24px', textAlign: 'center' }}>
              <div style={{ marginBottom: '8px' }}><Zap size={32} /></div>
              <div style={{ fontWeight: 600, marginBottom: '4px', fontSize: '18px' }}>ChessMind PRO</div>
              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                Вы выбрали <strong>{annual ? 'Годовой' : 'Ежемесячный'}</strong> план за ${annual ? '6.40/мес (списание $76.80 раз в год)' : '8.00/мес'}.
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
              {PRO_FEATURES.slice(0, 4).map((f, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: 'var(--text-secondary)' }}>
                  <Check size={14} style={{ color: 'var(--text-primary)', flexShrink: 0 }} /> {f}
                </div>
              ))}
            </div>

            {errorMsg && (
              <div style={{ color: 'var(--danger)', fontSize: '13px', background: 'rgba(239, 68, 68, 0.1)', padding: '8px 12px', borderRadius: '8px', marginBottom: '16px', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                {errorMsg}
              </div>
            )}

            <button disabled={loading} onClick={handleCheckout} style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '15px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', border: 'none', color: '#000', background: 'var(--accent)', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Перенаправление в Stripe...' : `Оплатить — $${annual ? '76.80/год' : '8.00/мес'}`}
            </button>
            <p style={{ textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px' }}>
              Stripe secure checkout • Отмена в любой момент
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function PricingCard({ title, price, period, description, features, cta, href, onClick, highlighted, badge, icon }: {
  title: string; price: string; period: string; description: string; features: string[]; cta: string;
  href?: string; onClick?: () => void; highlighted?: boolean; badge?: string; icon: React.ReactNode
}) {
  const btnStyle: React.CSSProperties = highlighted
    ? { width: '100%', padding: '14px', borderRadius: '12px', fontSize: '15px', fontWeight: 700, cursor: 'pointer', border: 'none', color: '#000', background: 'var(--accent)', transition: 'all 0.2s' }
    : { width: '100%', padding: '14px', borderRadius: '12px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', color: 'var(--text-primary)', background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)', transition: 'all 0.2s' }

  return (
    <div style={{ background: 'var(--bg-card)', border: `1px solid ${highlighted ? 'var(--accent)' : 'var(--border)'}`, borderRadius: '16px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '0', position: 'relative', overflow: 'hidden' }}>
      {badge && (
        <div style={{ position: 'absolute', top: '20px', right: '20px', background: 'var(--accent)', borderRadius: '100px', padding: '4px 12px', fontSize: '12px', fontWeight: 600, color: '#000' }}>{badge}</div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', color: 'var(--text-primary)' }}>
        {icon}
        <span style={{ fontSize: '14px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{title}</span>
      </div>
      <div style={{ marginBottom: '4px' }}>
        <span style={{ fontSize: '3rem', fontWeight: 800, letterSpacing: '-0.02em', fontFamily: 'JetBrains Mono, monospace' }}>${price}</span>
        <span style={{ fontSize: '14px', color: 'var(--text-muted)', marginLeft: '4px' }}>{period}</span>
      </div>
      <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '28px' }}>{description}</div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px', flex: 1 }}>
        {features.map((f, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'var(--text-secondary)' }}>
            <Check size={14} style={{ color: 'var(--text-primary)', flexShrink: 0, marginTop: '2px' }} /> {f}
          </div>
        ))}
      </div>

      {href ? (
        <a href={href} style={btnStyle}>{cta}</a>
      ) : (
        <button onClick={onClick} style={btnStyle}>{cta}</button>
      )}
    </div>
  )
}
