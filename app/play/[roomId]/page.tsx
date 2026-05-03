'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Chess } from 'chess.js'
import { Copy, Check, Users, Clock, Flag, Handshake, Shield, Crosshair, Zap, Wifi, WifiOff, Loader2, Trophy, X, Brain, RefreshCw } from 'lucide-react'
import { useToast } from '@/components/ui/Toast'
import { formatTime } from '@/lib/chess-utils'
import type { Square } from 'chess.js'
import { useGameTheme, BOARD_COLORS, getCustomPieces } from '@/lib/theme-context'
import { supabase } from '@/lib/supabase'
import type { RealtimeChannel } from '@supabase/supabase-js'

const Chessboard = dynamic(() => import('react-chessboard').then(m => m.Chessboard), { ssr: false })

interface Player { userId: string; username: string; rating?: number }
interface GameState {
  white: Player | null
  black: Player | null
  status: 'waiting' | 'playing' | 'ended'
  result: string | null
}

export default function RoomPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const router = useRouter()
  const roomId = params.roomId as string
  const colorParam = searchParams.get('color') as 'white' | 'black' | null
  const { showToast } = useToast()
  const { boardTheme, pieceTheme } = useGameTheme()
  const boardColors = BOARD_COLORS[boardTheme]

  const [game, setGame] = useState(new Chess())
  const [gameState, setGameState] = useState<GameState>({
    white: null, black: null, status: 'waiting', result: null
  })
  const [playerColor, setPlayerColor] = useState<'white' | 'black'>(colorParam || 'white')
  const [connected, setConnected] = useState(false)
  const [copied, setCopied] = useState(false)
  const [moveHistory, setMoveHistory] = useState<string[]>([])
  const [rematchSent, setRematchSent] = useState(false)
  const [rematchReceived, setRematchReceived] = useState(false)
  const [whiteTime, setWhiteTime] = useState(300)
  const [blackTime, setBlackTime] = useState(300)
  const [moveSquares, setMoveSquares] = useState<{ [square: string]: any }>({})
  const [optionSquares, setOptionSquares] = useState<{ [square: string]: any }>({})
  const [gameOver, setGameOver] = useState(false)
  const [confetti, setConfetti] = useState(false)
  const [drawOffered, setDrawOffered] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [showResignConfirm, setShowResignConfirm] = useState(false)

  const channelRef = useRef<RealtimeChannel | null>(null)
  const gameRef = useRef(game)
  const gameOverRef = useRef(false)
  const playerColorRef = useRef(playerColor)
  const gameStateRef = useRef(gameState)

  useEffect(() => { gameRef.current = game }, [game])
  useEffect(() => { playerColorRef.current = playerColor }, [playerColor])
  useEffect(() => { gameStateRef.current = gameState }, [gameState])

  // Initialize time from URL
  useEffect(() => {
    const tc = searchParams.get('tc')
    if (tc) {
      const seconds = parseInt(tc)
      if (!isNaN(seconds)) {
        // -1 means unlimited (no timer)
        const timeVal = seconds === 0 ? -1 : seconds
        setWhiteTime(timeVal)
        setBlackTime(timeVal)
      }
    }
  }, [searchParams])

  const handleGameOver = useCallback(async (result: string) => {
    if (gameOverRef.current) return
    gameOverRef.current = true
    setGameOver(true)
    setGameState(prev => ({ ...prev, status: 'ended', result }))
    
    if (result === playerColorRef.current) {
      setConfetti(true)
      showToast('Победа! Отличная игра!', 'success')
      setTimeout(() => setConfetti(false), 5000)
    } else if (result === 'draw') {
      showToast('Ничья!', 'info')
    } else {
      showToast('Поражение. Учимся на ошибках!', 'warning')
    }

    try {
      const { data: { session } } = await supabase.auth.getSession()
      const myId = session?.user?.id
      
      // 1. Update profile stats if logged in
      if (myId) {
        const myColor = playerColorRef.current
        const won = result === myColor
        const isDraw = result === 'draw'
        const ratingDelta = won ? 15 : isDraw ? 0 : -10

        const { data: profile } = await supabase
          .from('profiles')
          .select('rating, wins, games_played')
          .eq('id', myId)
          .single()

        if (profile) {
          await supabase
            .from('profiles')
            .update({
              rating: Math.max(100, (profile.rating || 1200) + ratingDelta),
              wins: won ? (profile.wins || 0) + 1 : (profile.wins || 0),
              games_played: (profile.games_played || 0) + 1,
            })
            .eq('id', myId)
          setIsSaved(true)
        }
      }

      // 2. Save game record (only white player saves in multiplayer to avoid race conditions)
      if (playerColorRef.current !== 'white') {
        console.log('Skipping history save: will be handled by white player')
        return
      }

      const wId = gameStateRef.current.white?.userId
      const bId = gameStateRef.current.black?.userId
      
      console.log('Attempting to save game:', { wId, bId, result, roomId })

      if (wId || bId) {
        const res = await fetch('/api/games', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            white_player_id: wId,
            black_player_id: bId,
            pgn: gameRef.current.pgn(),
            result,
            game_mode: 'multiplayer',
            room_id: roomId
          })
        })
        
        if (res.ok) {
          console.log('Game saved to history successfully')
        } else {
          const err = await res.json()
          console.error('Failed to save game:', err.error)
        }
      } else {
        console.warn('Cannot save game: one or both player IDs are missing from state', { wId, bId })
      }
    } catch (err) {
      console.error('Error in handleGameOver:', err)
    }
  }, [roomId, showToast])

  // Setup Supabase Realtime channel
  useEffect(() => {
    const setup = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      const user = session?.user
      const userId = user?.id || `guest_${Math.random().toString(36).substring(7)}`
      const username = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Аноним'

      const channel = supabase.channel(`game:${roomId}`, {
        config: {
          broadcast: { self: false },
          presence: { key: userId },
        }
      })
      channelRef.current = channel

      // Presence sync → detect when both players joined
      channel.on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState()
        const players = Object.entries(state).map(([uid, presences]: [string, any]) => ({
          userId: uid,
          ...presences[0]
        }))

        if (players.length >= 2) {
          // Sort by join time
          const sorted = players.sort((a, b) => a.joined_at - b.joined_at)
          
          let whitePl, blackPl;
          
          // Determine who is white and who is black
          // Priority 1: If someone explicitly has 'white' or 'black' preference
          const p1 = sorted[0]
          const p2 = sorted[1]
          
          if (p1.color === 'white' || p2.color === 'black') {
            whitePl = p1; blackPl = p2;
          } else if (p1.color === 'black' || p2.color === 'white') {
            whitePl = p2; blackPl = p1;
          } else {
            // Default to join order
            whitePl = p1; blackPl = p2;
          }

          setGameState(prev => ({
            ...prev,
            white: { userId: whitePl.userId, username: whitePl.username, rating: whitePl.rating },
            black: { userId: blackPl.userId, username: blackPl.username, rating: blackPl.rating },
            status: 'playing'
          }))

          // Sync player's local color state with the determined roles
          const myNewColor = whitePl.userId === userId ? 'white' : 'black'
          if (playerColorRef.current !== myNewColor) {
            setPlayerColor(myNewColor)
            playerColorRef.current = myNewColor
          }

          showToast('Игра началась!', 'success')
        }
      })

      // Receive opponent's move
      channel.on('broadcast', { event: 'move' }, ({ payload }: any) => {
        const currentPgn = gameRef.current.pgn()
        const newGame = new Chess()
        newGame.loadPgn(currentPgn)
        
        try {
          newGame.move(payload.san)
          setGame(newGame)
          gameRef.current = newGame
          setMoveHistory(prev => [...prev, payload.san])
          setOptionSquares({}) // Clear highlights on opponent move
        } catch (err) {
          console.error('Failed to apply remote move, syncing via FEN:', err)
          const fallbackGame = new Chess(payload.fen)
          setGame(fallbackGame)
          gameRef.current = fallbackGame
        }

        if (newGame.isGameOver()) {
          const result = newGame.isCheckmate()
            ? (newGame.turn() === 'w' ? 'black' : 'white')
            : 'draw'
          handleGameOver(result)
        }
      })

      channel.on('broadcast', { event: 'game_event' }, ({ payload }: any) => {
        switch (payload.type) {
          case 'resign': handleGameOver(payload.winner); break
          case 'draw_offer': setDrawOffered(true); showToast('Соперник предлагает ничью', 'info'); break
          case 'draw_accept': handleGameOver('draw'); break
          case 'rematch_request': setRematchReceived(true); break
          case 'rematch_accept': window.location.reload(); break
        }
      })

      await channel.subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          setConnected(true)
          let userRating = 1200
          if (user) {
            const { data: prof } = await supabase.from('profiles').select('rating').eq('id', user.id).single()
            if (prof) userRating = prof.rating
          }
          await channel.track({ username, rating: userRating, color: colorParam, joined_at: Date.now() })
        }
      })
    }
    setup()
    return () => { channelRef.current?.unsubscribe() }
  }, [roomId, colorParam, handleGameOver, showToast])

  // Timer logic
  useEffect(() => {
    if (gameOver || gameState.status !== 'playing') return
    
    const interval = setInterval(() => {
      const turn = game.turn()
      if (turn === 'w') {
        setWhiteTime(t => {
          if (t === -1) return -1
          if (t <= 0) {
            handleGameOver('black')
            return 0
          }
          return t - 1
        })
      } else {
        setBlackTime(t => {
          if (t === -1) return -1
          if (t <= 0) {
            handleGameOver('white')
            return 0
          }
          return t - 1
        })
      }
    }, 1000)
    
    return () => clearInterval(interval)
  }, [game, gameOver, gameState.status, handleGameOver])

  function onDrop(sourceSquare: string, targetSquare: string) {
    if (gameOver || gameState.status !== 'playing') return false
    if (game.turn() !== playerColor[0]) return false
    const newGame = new Chess()
    newGame.loadPgn(game.pgn())
    const move = newGame.move({ from: sourceSquare as Square, to: targetSquare as Square, promotion: 'q' })
    if (!move) return false
    
    setGame(newGame)
    gameRef.current = newGame
    setMoveHistory(prev => [...prev, move.san])
    channelRef.current?.send({ type: 'broadcast', event: 'move', payload: { san: move.san, fen: newGame.fen() } })
    
    if (newGame.isGameOver()) {
      handleGameOver(newGame.isCheckmate() ? (newGame.turn() === 'w' ? 'black' : 'white') : 'draw')
    }
    return true
  }

  function sendRematchRequest() {
    setRematchSent(true)
    channelRef.current?.send({ type: 'broadcast', event: 'game_event', payload: { type: 'rematch_request' } })
  }

  function acceptRematch() {
    channelRef.current?.send({ type: 'broadcast', event: 'game_event', payload: { type: 'rematch_accept' } })
    window.location.reload()
  }

  function onSquareClick(square: Square) {
    if (game.turn() === playerColor[0]) {
      const piece = game.get(square)
      if (piece && piece.color === playerColor[0]) {
        const moves = game.moves({ square, verbose: true })
        const newSquares: { [sq: string]: any } = {}
        moves.forEach((move) => {
          newSquares[move.to] = {
            background: game.get(move.to as Square) ? 'radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)' : 'radial-gradient(circle, rgba(0,0,0,.1) 30%, transparent 30%)',
            borderRadius: '50%',
          }
        })
        newSquares[square] = { background: 'rgba(255, 255, 0, 0.4)' }
        setOptionSquares(newSquares)
      } else {
        if (optionSquares[square]) onDrop(Object.keys(optionSquares).find(s => optionSquares[s].background === 'rgba(255, 255, 0, 0.4)')!, square)
        setOptionSquares({})
      }
    }
  }

  const resign = () => {
    setShowResignConfirm(true)
  }

  const confirmResign = () => {
    const winner = playerColor === 'white' ? 'black' : 'white'
    channelRef.current?.send({ type: 'broadcast', event: 'game_event', payload: { type: 'resign', winner } })
    handleGameOver(winner)
    setShowResignConfirm(false)
  }

  const offerDraw = () => {
    channelRef.current?.send({ type: 'broadcast', event: 'game_event', payload: { type: 'draw_offer' } })
    showToast('Предложение ничьи отправлено', 'info')
  }

  const acceptDraw = () => {
    channelRef.current?.send({ type: 'broadcast', event: 'game_event', payload: { type: 'draw_accept' } })
    handleGameOver('draw')
    setDrawOffered(false)
  }

  const declineDraw = () => {
    channelRef.current?.send({ type: 'broadcast', event: 'game_event', payload: { type: 'draw_decline' } })
    setDrawOffered(false)
  }

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/play/${roomId}`)
    setCopied(true)
    showToast('Ссылка скопирована!', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  const tc = (s: number) => s === -1 ? 'var(--text-primary)' : s < 30 ? '#ef4444' : s < 60 ? '#f59e0b' : 'var(--text-primary)'

  const saveAndAnalyze = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const myId = session?.user?.id || `guest_${Math.random().toString(36).substring(7)}`
      
      const res = await fetch('/api/games', { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ 
          white_player_id: playerColor === 'white' ? myId : (gameState.white?.userId || null),
          black_player_id: playerColor === 'black' ? myId : (gameState.black?.userId || null),
          pgn: game.pgn(), 
          result: gameState.result, 
          game_mode: 'multiplayer',
          room_id: roomId 
        }) 
      })
      const saved = await res.json()
      router.push(`/analysis/${saved.id || 'demo'}`)
    } catch (err) { 
      console.error('Save and analyze error:', err)
      router.push('/analysis/demo') 
    }
  }

  return (
    <div style={{ minHeight: '100vh', padding: '80px 24px 40px' }}>
      {/* Confetti */}
      {confetti && (
        <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9998, overflow: 'hidden' }}>
          {[...Array(30)].map((_, i) => (
            <div key={i} style={{
              position: 'absolute', left: `${Math.random() * 100}%`, top: '-20px',
              width: '8px', height: '8px',
              background: `hsl(${Math.random() * 360}, 80%, 60%)`,
              borderRadius: Math.random() > 0.5 ? '50%' : '2px',
              animation: `confettiFall ${2 + Math.random() * 3}s linear ${Math.random() * 2}s forwards`
            }} />
          ))}
        </div>
      )}

      {/* Banners Layer */}
      <div style={{ position: 'fixed', top: '80px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', maxWidth: '400px', pointerEvents: 'none' }}>
        {/* Draw offer banner */}
        {drawOffered && (
          <div style={{
            background: 'rgba(20,20,20,0.8)', backdropFilter: 'blur(12px)', border: '1px solid rgba(99,102,241,0.3)',
            borderRadius: '16px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px', 
            boxShadow: '0 12px 40px rgba(0,0,0,0.5)', animation: 'slideDown 0.3s ease-out', pointerEvents: 'auto'
          }}>
            <span style={{ fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px', color: '#fff' }}>
              <Handshake size={20} color="#6366f1" /> Предложение ничьи
            </span>
            <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
              <button onClick={acceptDraw} style={{ padding: '6px 14px', borderRadius: '8px', background: '#6366f1', border: 'none', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}>Принять</button>
              <button onClick={declineDraw} style={{ padding: '6px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', fontWeight: 500, cursor: 'pointer', fontSize: '12px' }}>Нет</button>
            </div>
          </div>
        )}

        {/* Rematch request banner */}
        {rematchReceived && gameOver && (
          <div style={{
            background: 'rgba(20,20,20,0.8)', backdropFilter: 'blur(12px)', border: '1px solid rgba(34,197,94,0.3)',
            borderRadius: '16px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px', 
            boxShadow: '0 12px 40px rgba(0,0,0,0.5)', animation: 'slideDown 0.3s ease-out', pointerEvents: 'auto'
          }}>
            <span style={{ fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '10px', color: '#fff' }}>
              <RefreshCw size={20} color="#22c55e" /> Хотят реванш!
            </span>
            <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto' }}>
              <button onClick={acceptRematch} style={{ padding: '6px 14px', borderRadius: '8px', background: '#22c55e', border: 'none', color: '#fff', fontWeight: 600, cursor: 'pointer', fontSize: '12px' }}>Принять</button>
              <button onClick={() => setRematchReceived(false)} style={{ padding: '6px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', fontWeight: 500, cursor: 'pointer', fontSize: '12px' }}>Нет</button>
            </div>
          </div>
        )}
      </div>

      {/* Resign Confirm Modal */}
      {showResignConfirm && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, animation: 'fadeIn 0.2s ease-out' }}>
          <div className="card" style={{ padding: '32px', maxWidth: '360px', width: '90%', textAlign: 'center', border: '1px solid rgba(239,68,68,0.2)' }}>
            <Flag size={48} color="#ef4444" style={{ marginBottom: '16px' }} />
            <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Сдаться?</h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '14px' }}>Вы признаете поражение в текущей партии.</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button onClick={confirmResign} style={{ padding: '12px', borderRadius: '12px', background: '#ef4444', border: 'none', color: '#fff', fontWeight: 600, cursor: 'pointer' }}>Да, сдаюсь</button>
              <button onClick={() => setShowResignConfirm(false)} style={{ padding: '12px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--border)', color: '#fff', fontWeight: 500, cursor: 'pointer' }}>Отмена</button>
            </div>
          </div>
        </div>
      )}

      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 280px', gap: '32px', alignItems: 'start' }}>
        {/* Board and Player Bars */}
        <div>
          {/* Top Player (Opponent) */}
          <PlayerBar 
            player={playerColor === 'white' ? gameState.black : gameState.white} 
            color={playerColor === 'white' ? 'black' : 'white'} 
            time={playerColor === 'white' ? blackTime : whiteTime} 
            isActive={(playerColor === 'white' ? game.turn() === 'b' : game.turn() === 'w') && !gameOver && gameState.status === 'playing'} 
            timeColor={tc(playerColor === 'white' ? blackTime : whiteTime)} 
          />
          
          <div style={{ margin: '12px 0', maxWidth: '560px' }}>
            <Chessboard
              position={game.fen()}
              onPieceDrop={onDrop}
              onSquareClick={onSquareClick}
              boardOrientation={playerColor}
              customDarkSquareStyle={{ backgroundColor: boardColors.dark }}
              customLightSquareStyle={{ backgroundColor: boardColors.light }}
              customSquareStyles={optionSquares}
              customBoardStyle={{ borderRadius: '4px', boxShadow: '0 5px 15px rgba(0,0,0,0.5)' }}
              customPieces={getCustomPieces(pieceTheme)}
              arePiecesDraggable={!gameOver && gameState.status === 'playing'}
            />
          </div>

          {/* Bottom Player (You) */}
          <PlayerBar 
            player={playerColor === 'white' ? gameState.white : gameState.black} 
            color={playerColor === 'white' ? 'white' : 'black'} 
            time={playerColor === 'white' ? whiteTime : blackTime} 
            isActive={(playerColor === 'white' ? game.turn() === 'w' : game.turn() === 'b') && !gameOver && gameState.status === 'playing'} 
            timeColor={tc(playerColor === 'white' ? whiteTime : blackTime)} 
          />
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Connection + Room */}
          <div className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              {connected
                ? <Wifi size={14} style={{ color: '#22c55e' }} />
                : <WifiOff size={14} style={{ color: '#ef4444' }} />}
              <span style={{ fontSize: '13px', color: connected ? '#22c55e' : '#ef4444' }}>
                {connected ? 'Подключено' : 'Подключение...'}
              </span>
            </div>
            {gameState.status === 'waiting' && (
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px', padding: '10px', background: 'rgba(99,102,241,0.08)', borderRadius: '8px', border: '1px solid rgba(99,102,241,0.15)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Loader2 size={14} className="animate-spin" /> Ожидаем второго игрока...
                </div>
              </div>
            )}
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Комната</div>
            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '22px', fontWeight: 700, letterSpacing: '0.1em', color: '#6366f1' }}>{roomId}</div>
          </div>

          {/* Share */}
          <button onClick={copyLink} className="card"
            style={{ padding: '14px 20px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: 'var(--text-secondary)', background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', width: '100%', transition: 'all 0.2s', textAlign: 'left' }}>
            {copied ? <Check size={14} style={{ color: '#22c55e' }} /> : <Copy size={14} />}
            {copied ? 'Скопировано!' : 'Копировать ссылку'}
          </button>

          {/* Game Over Banner */}
          {gameOver && (
            <div className="card" style={{ padding: '24px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--accent-border)', animation: 'fadeIn 0.5s ease-out' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ padding: '8px', borderRadius: '10px', background: gameState.result === playerColor ? 'rgba(34,197,94,0.1)' : gameState.result === 'draw' ? 'rgba(99,102,241,0.1)' : 'rgba(239,68,68,0.1)' }}>
                  {gameState.result === playerColor ? <Trophy size={20} color="#22c55e" /> : gameState.result === 'draw' ? <Handshake size={20} color="#6366f1" /> : <X size={20} color="#ef4444" />}
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>
                  {gameState.result === playerColor ? 'Победа!' : gameState.result === 'draw' ? 'Ничья' : 'Поражение'}
                </h2>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Рейтинг</span>
                <span style={{ fontWeight: 700, color: gameState.result === playerColor ? '#22c55e' : gameState.result === 'draw' ? 'var(--text-muted)' : '#ef4444' }}>
                  {gameState.result === playerColor ? '+15' : gameState.result === 'draw' ? '0' : '-10'}
                </span>
              </div>

              <button onClick={saveAndAnalyze} style={{ width: '100%', padding: '12px', borderRadius: '12px', background: 'var(--accent)', color: '#000', fontWeight: 700, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Brain size={18} /> Получить AI-разбор
              </button>
            </div>
          )}

          {/* Game actions */}
          {gameState.status === 'playing' && !gameOver && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={offerDraw}
                style={{ flex: 1, padding: '10px', borderRadius: '10px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--border)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s' }}>
                <Handshake size={14} /> Ничья
              </button>
              <button onClick={resign}
                style={{ flex: 1, padding: '10px', borderRadius: '10px', fontSize: '13px', fontWeight: 500, cursor: 'pointer', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', color: '#ef4444', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s' }}>
                <Flag size={14} /> Сдаться
              </button>
            </div>
          )}

          {/* Move history */}
          <div className="card" style={{ padding: '16px' }}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' }}>История ходов</div>
            <div style={{ maxHeight: '240px', overflowY: 'auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
              {moveHistory.length === 0
                ? <div style={{ color: 'var(--text-muted)', fontSize: '13px', gridColumn: '1/-1' }}>Ожидание первого хода...</div>
                : moveHistory.map((m, i) => (
                  <div key={i} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', padding: '4px 8px', borderRadius: '6px', background: i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'transparent', color: 'var(--text-primary)' }}>
                    {i % 2 === 0 && <span style={{ color: 'var(--text-muted)', marginRight: '4px' }}>{Math.floor(i / 2) + 1}.</span>}{m}
                  </div>
                ))
              }
            </div>
          </div>

          {/* Sidebar elements */}
        </div>
      </div>

      {/* Game Over Modal */}
      {gameOver && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, animation: 'fadeIn 0.3s ease-out'
        }}>
          <div className="card" style={{
            width: '100%', maxWidth: '400px', padding: '32px',
            textAlign: 'center', border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 20px 50px rgba(0,0,0,0.5)', animation: 'slideUp 0.4s ease-out'
          }}>
            <div style={{ marginBottom: '24px' }}>
              {gameState.result === playerColor ? (
                <div style={{ background: 'rgba(34,197,94,0.1)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Trophy size={32} color="#22c55e" />
                </div>
              ) : gameState.result === 'draw' ? (
                <div style={{ background: 'rgba(99,102,241,0.1)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <Handshake size={32} color="#6366f1" />
                </div>
              ) : (
                <div style={{ background: 'rgba(239,68,68,0.1)', width: '64px', height: '64px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                  <X size={32} color="#ef4444" />
                </div>
              )}
              
              <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: '0 0 8px 0' }}>
                {gameState.result === playerColor ? 'Победа!' : gameState.result === 'draw' ? 'Ничья' : 'Поражение'}
              </h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
                {gameState.result === 'draw' ? 'Игра окончена миром' : `Победа ${gameState.result === 'white' ? 'белых' : 'черных'}`}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button onClick={saveAndAnalyze}
                style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '15px', fontWeight: 600, cursor: 'pointer', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Brain size={18} /> Получить AI-разбор
              </button>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {rematchReceived ? (
                  <button onClick={acceptRematch}
                    style={{ padding: '12px', borderRadius: '12px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', background: '#22c55e', border: 'none', color: '#fff' }}>
                    Принять реванш
                  </button>
                ) : (
                  <button onClick={sendRematchRequest} disabled={rematchSent}
                    style={{ padding: '12px', borderRadius: '12px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', opacity: rematchSent ? 0.5 : 1 }}>
                    {rematchSent ? 'Ожидание...' : 'Реванш'}
                  </button>
                )}
                
                <button onClick={() => router.push('/play')}
                  style={{ padding: '12px', borderRadius: '12px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}>
                  Новая игра
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes confettiFall {
          to { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  )
}

function PlayerBar({ player, color, time, isActive, timeColor }: {
  player: Player | null; color: string; time: number; isActive: boolean; timeColor: string
}) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '12px 16px', maxWidth: '560px', borderRadius: '12px',
      background: isActive ? 'rgba(99,102,241,0.08)' : 'rgba(255,255,255,0.02)',
      border: `1px solid ${isActive ? 'rgba(99,102,241,0.2)' : 'var(--border)'}`,
      transition: 'all 0.3s'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: color === 'white' ? '#f0d9b5' : '#1a1a1a', border: '2px solid rgba(255,255,255,0.2)', flexShrink: 0 }} />
        <div>
          <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{player?.username || 'Ожидание...'}</div>
          {player?.rating && <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Рейтинг {player.rating}</div>}
        </div>
      </div>
      <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '1.4rem', fontWeight: 700, color: timeColor, display: 'flex', alignItems: 'center', gap: '6px' }}>
        {time !== -1 && <Clock size={16} style={{ color: 'var(--text-muted)' }} />}
        {time === -1 ? '∞' : formatTime(time)}
      </div>
    </div>
  )
}
