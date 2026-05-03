'use client'

import { useEffect, useState, useCallback, useRef, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Chess } from 'chess.js'
import { Brain, Clock, RotateCcw, Trophy, Handshake, X } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { formatTime, getAllFens } from '@/lib/chess-utils'
import { supabase } from '@/lib/supabase'
import type { Square } from 'chess.js'
import { useGameTheme, BOARD_COLORS, getCustomPieces } from '@/lib/theme-context'

const Chessboard = dynamic(() => import('react-chessboard').then(m => m.Chessboard), { ssr: false })

const DEPTH_LABELS: Record<string, string> = { '2': 'Новичок', '5': 'Любитель', '10': 'Опытный', '18': 'Мастер' }

function AIGameInner() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { showToast } = useToast()
  const { boardTheme, pieceTheme } = useGameTheme()
  const boardColors = BOARD_COLORS[boardTheme]
  const depth = searchParams.get('depth') || '5'
  const colorParam = searchParams.get('color') as 'white' | 'black' | null

  const [game, setGame] = useState(new Chess())
  const [playerColor] = useState<'white' | 'black'>(colorParam || 'white')
  const [moveHistory, setMoveHistory] = useState<string[]>([])
  const [savedGameId, setSavedGameId] = useState<string | null>(null)
  const [whiteTime, setWhiteTime] = useState(300)
  const [blackTime, setBlackTime] = useState(300)
  const [gameOver, setGameOver] = useState(false)
  const [gameResult, setGameResult] = useState<string | null>(null)
  const [optionSquares, setOptionSquares] = useState<{ [square: string]: any }>({})
  const [confetti, setConfetti] = useState(false)
  const [aiThinking, setAiThinking] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const gameRef = useRef(game)
  
  // Keep ref in sync for callbacks
  useEffect(() => {
    gameRef.current = game
  }, [game])
  
  // Initialize time from URL
  useEffect(() => {
    const tc = searchParams.get('tc')
    if (tc) {
      const seconds = parseInt(tc)
      if (!isNaN(seconds)) {
        setWhiteTime(seconds)
        setBlackTime(seconds)
      }
    }
  }, [searchParams])

  const handleGameOver = useCallback(async (result: string) => {
    setGameOver(true)
    setGameResult(result)
    setIsSaving(true)

    if (result === playerColor) {
      setConfetti(true)
      showToast('Победа!', 'success')
      setTimeout(() => setConfetti(false), 5000)
    } else if (result === 'draw') {
      showToast('Ничья!', 'info')
    } else {
      showToast('AI победил. Попробуйте ещё раз!', 'warning')
    }

    // Auto-save game to history
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const userId = session?.user?.id || `guest_${Math.random().toString(36).substring(7)}`
      
      const currentPgn = gameRef.current.pgn()
      console.log('[AI Game] Saving game with PGN:', currentPgn)

      const res = await fetch('/api/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          white_player_id: playerColor === 'white' ? userId : null,
          black_player_id: playerColor === 'black' ? userId : null,
          pgn: currentPgn,
          result,
          game_mode: 'vs_ai'
        })
      })
      
      if (res.ok) {
        const saved = await res.json()
        setSavedGameId(saved.id)
      }
    } catch (err) {
      console.error('Failed to auto-save AI game:', err)
    } finally {
      setIsSaving(false)
    }
  }, [playerColor, showToast])

  const workerRef = useRef<Worker | null>(null)
  
  // Initialize Stockfish worker
  useEffect(() => {
    workerRef.current = new Worker('/stockfish.js')
    
    workerRef.current.onmessage = (e) => {
      const msg = e.data
      if (msg.startsWith('bestmove')) {
        const bestMove = msg.split(' ')[1]
        if (bestMove && bestMove !== '(none)') {
          const newGame = new Chess()
          newGame.loadPgn(gameRef.current.pgn())
          // stockfish returns long algebraic notation (e.g., e2e4)
          const move = newGame.move({
            from: bestMove.substring(0, 2) as Square,
            to: bestMove.substring(2, 4) as Square,
            promotion: bestMove.length > 4 ? bestMove.charAt(4) as any : 'q'
          })
          
          if (move) {
            setGame(newGame)
            gameRef.current = newGame
            setMoveHistory(prev => [...prev, move.san])
            setOptionSquares({}) // Clear highlights on AI move
            
            if (newGame.isGameOver()) {
              const result = newGame.isCheckmate()
                ? (newGame.turn() === 'w' ? 'black' : 'white')
                : 'draw'
              handleGameOver(result)
            }
          }
        }
        setAiThinking(false)
      }
    }

    workerRef.current.postMessage('uci')
    return () => workerRef.current?.terminate()
  }, [handleGameOver])

  const makeAiMove = useCallback((currentGame: Chess) => {
    if (!workerRef.current || currentGame.isGameOver()) return
    setAiThinking(true)
    
    // Convert depth level to Stockfish depth
    // 2=Novice (depth 1), 5=Amateur (depth 3), 10=Experienced (depth 8), 18=Master (depth 15)
    let sfDepth = 3
    if (depth === '2') sfDepth = 1
    if (depth === '10') sfDepth = 8
    if (depth === '18') sfDepth = 15

    workerRef.current.postMessage(`position fen ${currentGame.fen()}`)
    workerRef.current.postMessage(`go depth ${sfDepth}`)
  }, [depth])

  // AI makes first move if player is black
  useEffect(() => {
    if (playerColor === 'black' && game.turn() === 'w' && moveHistory.length === 0) {
      makeAiMove(game)
    }
  }, [playerColor, game, moveHistory.length, makeAiMove])

  // Timer
  useEffect(() => {
    if (gameOver || aiThinking) return
    const interval = setInterval(() => {
      if (game.turn() === 'w') {
        setWhiteTime(t => { if (t <= 1) { handleGameOver('black'); return 0 } return t - 1 })
      } else {
        setBlackTime(t => { if (t <= 1) { handleGameOver('white'); return 0 } return t - 1 })
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [game, gameOver, aiThinking, handleGameOver])

  function onDrop(sourceSquare: string, targetSquare: string) {
    if (gameOver || game.turn() !== playerColor[0] || aiThinking) return false
    try {
      const newGame = new Chess()
      newGame.loadPgn(game.pgn())
      const move = newGame.move({ from: sourceSquare as Square, to: targetSquare as Square, promotion: 'q' })
      if (!move) return false
      
      setGame(newGame)
      gameRef.current = newGame // Update ref immediately for potential handleGameOver
      setMoveHistory(prev => [...prev, move.san])
      setOptionSquares({})
      
      if (newGame.isGameOver()) {
        const result = newGame.isCheckmate()
          ? (newGame.turn() === 'w' ? 'black' : 'white')
          : 'draw'
        handleGameOver(result)
        return true
      }
      
      // AI responds
      makeAiMove(newGame)
      return true
    } catch (err) { 
      console.error('Move error:', err)
      return false 
    }
  }

  function getMoveOptions(square: Square) {
    const moves = game.moves({
      square,
      verbose: true
    })
    if (moves.length === 0) {
      setOptionSquares({})
      return false
    }

    const newSquares: { [square: string]: any } = {}
    moves.map((move) => {
      const fromPiece = game.get(square);
      const toPiece = game.get(move.to as Square);
      newSquares[move.to] = {
        background:
          toPiece && fromPiece && toPiece.color !== fromPiece.color
            ? 'radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)'
            : 'radial-gradient(circle, rgba(0,0,0,.1) 30%, transparent 30%)',
        borderRadius: '50%',
      }
      return move
    })
    newSquares[square] = {
      background: 'rgba(255, 255, 0, 0.4)',
    }
    setOptionSquares(newSquares)
    return true
  }

  function onSquareClick(square: Square) {
    if (gameOver || game.turn() !== playerColor[0] || aiThinking) return

    // If we have highlighted squares and click one, try to move
    if (optionSquares[square] && square !== Object.keys(optionSquares).find(s => optionSquares[s].background === 'rgba(255, 255, 0, 0.4)')) {
      const from = Object.keys(optionSquares).find(s => optionSquares[s].background === 'rgba(255, 255, 0, 0.4)')
      if (from) {
        onDrop(from, square)
        return
      }
    }

    const piece = game.get(square)
    if (piece && piece.color === playerColor[0]) {
      getMoveOptions(square)
    } else {
      setOptionSquares({})
    }
  }

  const resetGame = () => {
    setGame(new Chess())
    setMoveHistory([])
    setWhiteTime(300)
    setBlackTime(300)
    setGameOver(false)
    setGameResult(null)
    setOptionSquares({})
    setConfetti(false)
  }

  const timeColor = (s: number) => s < 30 ? '#ef4444' : s < 60 ? '#f59e0b' : 'var(--text-primary)'

  return (
    <div style={{ minHeight: '100vh', padding: '80px 24px 40px' }}>
      {confetti && (
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9998, overflow: 'hidden' }}>
          {[...Array(30)].map((_, i) => (
            <div key={i} style={{ position: 'absolute', left: `${Math.random() * 100}%`, top: '-20px', width: '8px', height: '8px', background: `hsl(${Math.random() * 360}, 80%, 60%)`, borderRadius: Math.random() > 0.5 ? '50%' : '2px', animation: `confettiFall ${2 + Math.random() * 3}s linear ${Math.random() * 2}s forwards` }} />
          ))}
        </div>
      )}

      <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr auto', gap: '32px', alignItems: 'start' }}>
        <div>
          {/* AI player bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', maxWidth: '560px', borderRadius: '12px', marginBottom: '12px', background: game.turn() !== playerColor[0] && !gameOver ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${game.turn() !== playerColor[0] ? 'rgba(99,102,241,0.2)' : 'var(--border)'}`, transition: 'all 0.2s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'rgba(99,102,241,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Brain size={18} style={{ color: '#6366f1' }} />
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>Stockfish AI</div>
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{DEPTH_LABELS[depth] || 'Любитель'} {aiThinking ? '• думает...' : ''}</div>
              </div>
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '1.4rem', fontWeight: 700, color: timeColor(playerColor === 'white' ? blackTime : whiteTime), display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} style={{ color: 'var(--text-muted)' }} /> {formatTime(playerColor === 'white' ? blackTime : whiteTime)}
            </div>
          </div>

          <div className="chess-board-wrapper" style={{ maxWidth: '560px' }}>
            <Chessboard
              position={game.fen()}
              onPieceDrop={onDrop}
              onSquareClick={onSquareClick}
              boardOrientation={playerColor}
              customDarkSquareStyle={{ backgroundColor: boardColors.dark }}
              customLightSquareStyle={{ backgroundColor: boardColors.light }}
              customSquareStyles={optionSquares}
              customPieces={getCustomPieces(pieceTheme)}
              customBoardStyle={{ borderRadius: '4px', boxShadow: '0 5px 15px rgba(0,0,0,0.5)' }}
              arePiecesDraggable={!gameOver && !aiThinking}
            />
          </div>

          {/* Player bar */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', maxWidth: '560px', borderRadius: '12px', marginTop: '12px', background: game.turn() === playerColor[0] && !gameOver ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.02)', border: `1px solid ${game.turn() === playerColor[0] ? 'rgba(99,102,241,0.2)' : 'var(--border)'}`, transition: 'all 0.2s' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: playerColor === 'white' ? '#f0d9b5' : '#1a1a1a', border: '2px solid rgba(255,255,255,0.2)' }} />
              <div style={{ fontWeight: 600 }}>Вы</div>
            </div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '1.4rem', fontWeight: 700, color: timeColor(playerColor === 'white' ? whiteTime : blackTime), display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Clock size={16} style={{ color: 'var(--text-muted)' }} /> {formatTime(playerColor === 'white' ? whiteTime : blackTime)}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ width: '260px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card" style={{ padding: '16px' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>Ходы</div>
            <div style={{ maxHeight: '300px', overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3px' }}>
              {moveHistory.length === 0
                ? <div style={{ color: 'var(--text-muted)', fontSize: '13px', gridColumn: '1/-1' }}>Сделайте первый ход</div>
                : moveHistory.map((m, i) => (
                  <div key={i} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', padding: '3px 8px', borderRadius: '5px', background: i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'transparent', color: i % 2 === 0 ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                    {i % 2 === 0 && <span style={{ color: 'var(--text-muted)', marginRight: '3px' }}>{Math.floor(i / 2) + 1}.</span>}{m}
                  </div>
                ))}
            </div>
          </div>

          <button onClick={resetGame} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '14px', fontWeight: 500, transition: 'all 0.2s' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.08)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)'}>
            <RotateCcw size={14} /> Новая партия
          </button>

          {gameOver && (
            <div style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '14px', padding: '20px' }}>
                {gameResult === 'white' ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Trophy size={18} color="#22c55e" /> Победа!</div>
                ) : gameResult === 'draw' ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Handshake size={18} color="#6366f1" /> Ничья</div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><X size={18} color="#ef4444" /> Поражение</div>
                )}
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '14px' }}>Получите AI-анализ своих когнитивных паттернов</p>
              <button 
                onClick={() => savedGameId && router.push(`/analysis/${savedGameId}`)} 
                disabled={isSaving || !savedGameId}
                style={{ 
                  width: '100%', 
                  padding: '10px', 
                  borderRadius: '8px', 
                  fontSize: '13px', 
                  fontWeight: 600, 
                  cursor: (isSaving || !savedGameId) ? 'not-allowed' : 'pointer', 
                  background: (isSaving || !savedGameId) ? 'rgba(255,255,255,0.05)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)', 
                  border: 'none', 
                  color: (isSaving || !savedGameId) ? 'var(--text-muted)' : '#fff', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '6px',
                  opacity: (isSaving || !savedGameId) ? 0.7 : 1
                }}
              >
                <Brain size={14} /> 
                {isSaving ? 'Сохранение...' : savedGameId ? 'Получить AI-разбор' : 'Подготовка...'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AIGamePage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>Загрузка...</div>}>
      <AIGameInner />
    </Suspense>
  )
}
