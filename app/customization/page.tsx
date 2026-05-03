'use client'
import dynamic from 'next/dynamic'
import { Settings, Palette, Check, Sparkles } from 'lucide-react'
import { useGameTheme, BOARD_COLORS, getCustomPieces, ALL_PIECE_THEMES } from '@/lib/theme-context'

const Chessboard = dynamic(() => import('react-chessboard').then(m => m.Chessboard), { ssr: false })

export default function CustomizationPage() {
  const { boardTheme, pieceTheme, setBoardTheme, setPieceTheme } = useGameTheme()

  return (
    <div style={{ minHeight: '100vh', padding: '120px 24px 60px', maxWidth: '1000px', margin: '0 auto' }}>
      <div style={{ marginBottom: '40px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '12px', letterSpacing: '-0.02em' }}>
          Кастомизация <span style={{ color: 'var(--accent)' }}>ChessMind</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
          Настройте внешний вид доски и фигур под свой стиль
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '32px', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Board Themes */}
          <div className="card" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}>
                <Palette size={20} />
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0 }}>Темы доски</h2>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))', gap: '16px' }}>
              {(Object.keys(BOARD_COLORS) as Array<keyof typeof BOARD_COLORS>).map((theme) => (
                <button
                  key={theme}
                  onClick={() => setBoardTheme(theme)}
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '12px',
                    border: boardTheme === theme ? '3px solid var(--accent)' : '1px solid var(--border)',
                    background: BOARD_COLORS[theme].dark,
                    cursor: 'pointer',
                    padding: '4px',
                    transition: 'all 0.2s',
                    position: 'relative'
                  }}
                  title={theme}
                >
                  <div style={{ width: '100%', height: '100%', background: `linear-gradient(135deg, ${BOARD_COLORS[theme].light} 50%, ${BOARD_COLORS[theme].dark} 50%)`, borderRadius: '6px' }} />
                  {boardTheme === theme && (
                    <div style={{ position: 'absolute', top: '-6px', right: '-6px', background: 'var(--accent)', color: '#000', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
                      <Check size={12} strokeWidth={3} />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Piece Themes */}
          <div className="card" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                <Sparkles size={20} />
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700, margin: 0 }}>Наборы фигур</h2>
            </div>

            <div 
              className="custom-scrollbar"
              style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', 
                gap: '12px',
                maxHeight: '500px',
                overflowY: 'auto',
                paddingRight: '12px'
              }}>
              {ALL_PIECE_THEMES.map((themeId) => (
                <button
                  key={themeId}
                  onClick={() => setPieceTheme(themeId as any)}
                  style={{
                    padding: '16px 12px',
                    borderRadius: '12px',
                    background: pieceTheme === themeId ? 'var(--accent)' : 'rgba(255,255,255,0.03)',
                    color: pieceTheme === themeId ? '#000' : 'var(--text-primary)',
                    border: '1px solid',
                    borderColor: pieceTheme === themeId ? 'var(--accent)' : 'var(--border)',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    textTransform: 'capitalize',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                >
                  <div style={{ width: '40px', height: '40px', position: 'relative' }}>
                    <img 
                      src={`/pieces/${themeId}/wK.png`} 
                      alt={themeId} 
                      style={{ width: '100%', height: '100%', objectFit: 'contain', filter: pieceTheme === themeId ? 'brightness(0)' : 'none' }} 
                      onError={(e) => {
                        // Fallback for themes that might have different naming or missing files
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  </div>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                    {themeId.replace(/_/g, ' ')}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Preview Sidebar */}
        <div style={{ position: 'sticky', top: '100px' }}>
          <div className="card" style={{ padding: '24px', textAlign: 'center' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px' }}>Предпросмотр</h3>
            <div style={{ width: '100%', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', background: '#000' }}>
              <Chessboard
                position="r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3"
                boardWidth={252}
                customDarkSquareStyle={{ backgroundColor: BOARD_COLORS[boardTheme].dark }}
                customLightSquareStyle={{ backgroundColor: BOARD_COLORS[boardTheme].light }}
                customPieces={getCustomPieces(pieceTheme)}
                arePiecesDraggable={false}
              />
            </div>
            <div style={{ marginTop: '24px', padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', textAlign: 'left' }}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Выбрано:</div>
              <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '8px' }}>Доска: <span style={{ color: 'var(--accent)', textTransform: 'capitalize' }}>{boardTheme}</span></div>
              <div style={{ fontWeight: 600, fontSize: '14px' }}>Фигуры: <span style={{ color: 'var(--accent)', textTransform: 'capitalize' }}>{pieceTheme.replace(/_/g, ' ')}</span></div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.02);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }
      `}</style>
    </div>
  )
}
