'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { Menu, X, User, LogOut, Trophy, Play, ChevronDown, LogIn, Settings } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [userOpen, setUserOpen] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  
  // Auth modal state
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [isEmailLoading, setIsEmailLoading] = useState(false)
  
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Auth listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setCurrentUser(session?.user ?? null)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setCurrentUser(session?.user ?? null)
      if (event === 'SIGNED_IN') {
        router.refresh()
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

  // Close dropdowns on route change
  useEffect(() => {
    setMobileOpen(false)
    setUserOpen(false)
  }, [pathname])

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + '/')

  const handleGoogleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          }
        }
      })
      if (error) {
        alert('Ошибка Google входа: ' + error.message)
        console.error('Google OAuth error:', error)
      }
    } catch (err) {
      alert('Ошибка: ' + String(err))
      console.error('Unexpected error:', err)
    }
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsEmailLoading(true)
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}`
      }
    })
    setIsEmailLoading(false)
    if (error) {
      alert('Ошибка: ' + error.message)
    } else {
      alert('Ссылка для входа отправлена на ваш email!')
      setAuthModalOpen(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUserOpen(false)
  }

  return (
    <>
      <nav
        style={{
          position: 'fixed',
          top: scrolled ? '8px' : '16px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: scrolled ? 'calc(100% - 32px)' : 'calc(100% - 48px)',
          maxWidth: '1200px',
          zIndex: 50,
          transition: 'all 0.3s ease',
          background: scrolled
            ? 'rgba(10, 10, 10, 0.95)'
            : 'rgba(10, 10, 10, 0.8)',
          backdropFilter: 'blur(20px)',
          border: '1px solid var(--border)',
          borderRadius: '16px',
          padding: '12px 24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link
            href="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              textDecoration: 'none',
              color: 'var(--text-primary)',
            }}
          >
            <div
              style={{
                width: '32px',
                height: '32px',
                background: 'var(--accent)',
                color: '#000', // Black text on white logo background
                borderRadius: '8px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '18px',
                boxShadow: '0 0 15px var(--accent-glow)',
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"/><path d="M17 2H7v4h10V2Z"/><path d="M15 6v4h-6V6"/><path d="M16 10v4H8v-4"/><path d="M18 14v4H6v-4"/><path d="M20 18v4H4v-4"/></svg>
            </div>
            <span style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '-0.02em' }}>
              Chess<span style={{ color: 'var(--accent)' }}>Mind</span>
            </span>
          </Link>
  
          {/* Desktop Nav */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
            className="desktop-nav"
          >
            <NavLink href="/play" active={isActive('/play')}>
              <Play size={14} />
              Играть
            </NavLink>
            <NavLink href="/explore" active={isActive('/explore')}>
              Hall of Fame
            </NavLink>
            <NavLink href="/puzzles" active={isActive('/puzzles')}>
              Тренажер
            </NavLink>
            <NavLink href="/leaderboard" active={isActive('/leaderboard')}>
              <Trophy size={14} />
              Лидерборд
            </NavLink>
            <NavLink href="/shorts" active={isActive('/shorts')}>
              Shorts
            </NavLink>
            <NavLink href="/pricing" active={isActive('/pricing')}>
              PRO
            </NavLink>
          </div>
  
          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* Auth button */}
            <div style={{ position: 'relative' }}>
              {currentUser ? (
                <>
                  <button
                    onClick={() => setUserOpen(!userOpen)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      background: 'var(--accent-glow)',
                      border: '1px solid var(--accent-border)',
                      borderRadius: '10px',
                      padding: '8px 16px',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      fontSize: '14px',
                      fontWeight: 500,
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'rgba(59, 130, 246, 0.25)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'var(--accent-glow)'
                    }}
                  >
                    <User size={14} />
                    {currentUser.user_metadata?.name?.split(' ')[0] || 'Профиль'}
                    <ChevronDown size={12} />
                  </button>
  
                  {userOpen && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 'calc(100% + 8px)',
                        right: 0,
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border)',
                        borderRadius: '12px',
                        padding: '8px',
                        minWidth: '180px',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                        zIndex: 100,
                      }}
                    >
                      <DropdownItem href="/profile/me" icon={<User size={14} />} onClick={() => setUserOpen(false)}>
                        Мой профиль
                      </DropdownItem>
                      <DropdownItem href="/customization" icon={<Settings size={14} />} onClick={() => setUserOpen(false)}>
                        Оформление
                      </DropdownItem>
                      <div
                        style={{
                          height: '1px',
                          background: 'var(--border)',
                          margin: '4px 0',
                        }}
                      />
                      <button
                        onClick={handleLogout}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          fontSize: '14px',
                          color: 'var(--danger)',
                          background: 'transparent',
                          border: 'none',
                          width: '100%',
                          cursor: 'pointer',
                          textAlign: 'left',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(239,68,68,0.1)'
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'transparent'
                        }}
                      >
                        <LogOut size={14} />
                        Выйти
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    background: 'var(--accent)',
                    border: '1px solid var(--accent)',
                    borderRadius: '10px',
                    padding: '8px 16px',
                    color: '#000000',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: 600,
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--accent-hover)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'var(--accent)'
                  }}
                >
                  <LogIn size={14} />
                  Войти
                </button>
              )}
            </div>
  
            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                display: 'none',
                background: 'none',
                border: 'none',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                padding: '4px',
              }}
              className="mobile-menu-btn"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
  
        {/* Mobile menu */}
        {mobileOpen && (
          <div
            style={{
              marginTop: '16px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <MobileNavLink href="/play">Играть</MobileNavLink>
            <MobileNavLink href="/explore">Hall of Fame</MobileNavLink>
            <MobileNavLink href="/puzzles">Тренажер</MobileNavLink>
            <MobileNavLink href="/customization">Оформление</MobileNavLink>
            <MobileNavLink href="/shorts">Shorts</MobileNavLink>
            <MobileNavLink href="/leaderboard">Лидерборд</MobileNavLink>
            <MobileNavLink href="/pricing">PRO план</MobileNavLink>
          </div>
        )}
  
        <style>{`
          @media (max-width: 768px) {
            .desktop-nav { display: none !important; }
            .mobile-menu-btn { display: flex !important; }
          }
        `}</style>
      </nav>
  
      {/* Auth Modal - Moved OUTSIDE the nav to avoid parent's transform: translateX(-50%) centering issues */}
      {authModalOpen && (
        <div style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.7)',
          backdropFilter: 'blur(8px)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <div style={{
            background: 'var(--bg-card)',
            padding: '40px 32px',
            borderRadius: '24px',
            width: '90%',
            maxWidth: '420px',
            border: '1px solid var(--border)',
            position: 'relative',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
            animation: 'blurFadeIn 0.3s ease-out'
          }}>
            <h2 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '12px', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Вход в ChessMind</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '15px', lineHeight: 1.5 }}>Присоединяйтесь к сообществу IT-шахматистов и прокачивайте свое мышление.</p>
            
            <button 
              onClick={handleGoogleLogin} 
              style={{ 
                width: '100%', 
                padding: '14px', 
                background: '#ffffff', 
                color: '#000000', 
                borderRadius: '12px', 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                gap: '10px', 
                fontWeight: 600, 
                marginBottom: '24px', 
                cursor: 'pointer',
                border: 'none',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-1px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Продолжить с Google
            </button>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
              <span style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: 600 }}>ИЛИ</span>
              <div style={{ flex: 1, height: '1px', background: 'var(--border)' }}></div>
            </div>
            
            <form onSubmit={handleEmailLogin}>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                placeholder="ваша@почта.com" 
                required 
                style={{ 
                  width: '100%', 
                  padding: '14px 18px', 
                  background: 'rgba(255,255,255,0.03)', 
                  border: '1px solid var(--border)', 
                  borderRadius: '12px', 
                  color: 'var(--text-primary)', 
                  marginBottom: '16px',
                  outline: 'none',
                  fontSize: '15px',
                  transition: 'border-color 0.2s'
                }} 
                onFocus={e => e.currentTarget.style.borderColor = 'var(--accent)'}
                onBlur={e => e.currentTarget.style.borderColor = 'var(--border)'}
              />
              <button 
                type="submit" 
                disabled={isEmailLoading} 
                style={{ 
                  width: '100%', 
                  padding: '14px', 
                  background: 'var(--accent)', 
                  color: '#000000', 
                  borderRadius: '12px', 
                  fontWeight: 600, 
                  cursor: isEmailLoading ? 'not-allowed' : 'pointer', 
                  border: 'none',
                  opacity: isEmailLoading ? 0.7 : 1,
                  transition: 'all 0.2s',
                  fontSize: '15px'
                }}
                onMouseEnter={e => !isEmailLoading && (e.currentTarget.style.background = 'var(--accent-hover)')}
                onMouseLeave={e => !isEmailLoading && (e.currentTarget.style.background = 'var(--accent)')}
              >
                {isEmailLoading ? 'Отправка...' : 'Войти по магической ссылке'}
              </button>
            </form>
  
            <button 
              onClick={() => setAuthModalOpen(false)} 
              style={{ 
                position: 'absolute', 
                top: '24px', 
                right: '24px', 
                background: 'rgba(255,255,255,0.05)', 
                border: 'none', 
                color: 'var(--text-secondary)', 
                cursor: 'pointer',
                padding: '8px',
                borderRadius: '50%',
                display: 'flex',
                transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
            >
               <X size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  )
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string
  active: boolean
  children: React.ReactNode
}) {
  return (
    <Link
      href={href}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 14px',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: 500,
        color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
        background: active ? 'var(--accent-glow)' : 'transparent',
        border: active ? '1px solid var(--accent-border)' : '1px solid transparent',
        textDecoration: 'none',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        if (!active) {
          e.currentTarget.style.color = 'var(--text-primary)'
          e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
        }
      }}
      onMouseLeave={(e) => {
        if (!active) {
          e.currentTarget.style.color = 'var(--text-secondary)'
          e.currentTarget.style.background = 'transparent'
        }
      }}
    >
      {children}
    </Link>
  )
}

function MobileNavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      style={{
        display: 'block',
        padding: '12px 16px',
        borderRadius: '8px',
        fontSize: '15px',
        color: 'var(--text-secondary)',
        textDecoration: 'none',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
        e.currentTarget.style.color = 'var(--text-primary)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'transparent'
        e.currentTarget.style.color = 'var(--text-secondary)'
      }}
    >
      {children}
    </Link>
  )
}

function DropdownItem({
  href,
  icon,
  children,
  onClick,
}: {
  href: string
  icon: React.ReactNode
  children: React.ReactNode
  onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 12px',
        borderRadius: '8px',
        fontSize: '14px',
        color: 'var(--text-secondary)',
        textDecoration: 'none',
        transition: 'all 0.2s ease',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
        e.currentTarget.style.color = 'var(--text-primary)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'transparent'
        e.currentTarget.style.color = 'var(--text-secondary)'
      }}
    >
      {icon}
      {children}
    </Link>
  )
}
