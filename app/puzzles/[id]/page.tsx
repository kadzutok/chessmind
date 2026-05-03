'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Chess, Square } from 'chess.js'
import { Chessboard } from 'react-chessboard'
import { ChevronLeft, CheckCircle, XCircle, RefreshCw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useGameTheme, BOARD_COLORS, getCustomPieces } from '@/lib/theme-context'

import puzzlesData from '../treeData.json'

export default function PuzzlePlayer() {
  const { id } = useParams()
  const router = useRouter()
  
  const [game, setGame] = useState(new Chess())
  const [puzzle, setPuzzle] = useState<any>(null)
  const [expectedMoves, setExpectedMoves] = useState<string[]>([])
  const [moveIndex, setMoveIndex] = useState(0)
  const [optionSquares, setOptionSquares] = useState<any>({})
  const [moveFrom, setMoveFrom] = useState<Square | null>(null)
  
  const [status, setStatus] = useState<'playing' | 'success' | 'error'>('playing')
  const [orientation, setOrientation] = useState<'white' | 'black'>('white')

  const { boardTheme, pieceTheme } = useGameTheme()
  const boardColors = BOARD_COLORS[boardTheme]
  const customPieces = getCustomPieces(pieceTheme)

  useEffect(() => {
    const currentPuzzle = puzzlesData.find(p => p.id === id)
    if (currentPuzzle) {
      setPuzzle(currentPuzzle)
      const newGame = new Chess(currentPuzzle.fen)
      
      // Determine orientation based on who's turn it is in the FEN.
      // The FEN is the position BEFORE the opponent makes their mistake.
      // So if FEN is white to move, the opponent (white) makes a move, and WE play black.
      setOrientation(newGame.turn() === 'w' ? 'black' : 'white')
      
      setGame(newGame)
      setExpectedMoves(currentPuzzle.moves.split(' '))
      setStatus('playing')
      setMoveIndex(0)
    }
  }, [id])

  // Play the opponent's move automatically
  useEffect(() => {
    if (status !== 'playing' || !puzzle || expectedMoves.length === 0) return

    // Even indices (0, 2, 4) are opponent's moves
    if (moveIndex % 2 === 0 && moveIndex < expectedMoves.length) {
      const timer = setTimeout(() => {
        const moveStr = expectedMoves[moveIndex]
        const from = moveStr.substring(0, 2)
        const to = moveStr.substring(2, 4)
        const promotion = moveStr.length > 4 ? moveStr[4] : undefined

        const gameCopy = new Chess(game.fen())
        try {
          gameCopy.move({ from, to, promotion })
          setGame(gameCopy)
          setMoveIndex(moveIndex + 1)
        } catch (e) {
          console.error("Invalid opponent move:", moveStr)
        }
      }, 500) // Small delay for UX
      return () => clearTimeout(timer)
    }
    
    // Check if we completed all expected moves
    if (moveIndex >= expectedMoves.length) {
      setStatus('success')
      // Save progress
      const completed = JSON.parse(localStorage.getItem('chessmind_completed_puzzles') || '[]')
      if (!completed.includes(puzzle.id)) {
        completed.push(puzzle.id)
        localStorage.setItem('chessmind_completed_puzzles', JSON.stringify(completed))
      }
      
      // Unlock next levels (dynamic based on treeData)
      const unlocked = JSON.parse(localStorage.getItem('chessmind_unlocked_puzzles') || '["node_0_0"]')
      
      // Find children of this puzzle in the tree
      const children = puzzlesData
        .filter(p => p.parentId === puzzle.id)
        .map(p => p.id)
      
      let changed = false
      children.forEach(nextId => {
        if (!unlocked.includes(nextId)) {
          unlocked.push(nextId)
          changed = true
        }
      })
      if (changed) localStorage.setItem('chessmind_unlocked_puzzles', JSON.stringify(unlocked))
    }
  }, [moveIndex, expectedMoves, game, puzzle, status])

  function getMoveOptions(square: string) {
    if (status !== 'playing' || moveIndex % 2 === 0) return

    const moves = game.moves({
      square: square as Square,
      verbose: true
    })

    if (moves.length === 0) {
      setOptionSquares({})
      return
    }

    const newSquares: any = {}
    moves.map((move) => {
      const targetPiece = game.get(move.to as Square)
      const sourcePiece = game.get(square as Square)
      
      newSquares[move.to] = {
        background:
          targetPiece && sourcePiece && targetPiece.color !== sourcePiece.color
            ? 'radial-gradient(circle, rgba(0,0,0,.1) 85%, transparent 85%)'
            : 'radial-gradient(circle, rgba(0,0,0,.1) 25%, transparent 25%)',
        borderRadius: '50%'
      }
    })
    newSquares[square] = {
      background: 'rgba(255, 255, 0, 0.4)'
    }
    setOptionSquares(newSquares)
  }

  function makeMove(source: string, target: string) {
    if (status !== 'playing' || moveIndex % 2 === 0) return false

    const gameCopy = new Chess(game.fen())
    let move;
    try {
      move = gameCopy.move({ from: source, to: target, promotion: 'q' })
    } catch (e) {
      move = null
    }

    if (!move) return false // Not a legal move, ignore

    const expectedMove = expectedMoves[moveIndex]
    const userMove = source + target + (move.promotion ? 'q' : '')

    if (userMove.startsWith(expectedMove)) {
      setGame(gameCopy)
      setMoveIndex(moveIndex + 1)
      setOptionSquares({})
      setMoveFrom(null)
      return true
    } else {
      setStatus('error')
      setOptionSquares({})
      setMoveFrom(null)
      return false
    }
  }

  function onDrop(sourceSquare: string, targetSquare: string) {
    return makeMove(sourceSquare, targetSquare)
  }

  function onSquareClick(square: string) {
    if (status !== 'playing' || moveIndex % 2 === 0) return

    if (moveFrom) {
      const moveSuccess = makeMove(moveFrom, square)
      if (moveSuccess) return
    }

    const piece = game.get(square as Square)
    if (piece && piece.color === game.turn()) {
      setMoveFrom(square as Square)
      getMoveOptions(square)
    } else {
      setMoveFrom(null)
      setOptionSquares({})
    }
  }

  const retry = () => {
    if (!puzzle) return
    const newGame = new Chess(puzzle.fen)
    setGame(newGame)
    setStatus('playing')
    setMoveIndex(0)
    setOptionSquares({})
    setMoveFrom(null)
  }

  if (!puzzle) return null

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center pb-20" style={{ paddingTop: '90px' }}>
      {/* Header */}
      <div className="w-full max-w-5xl px-6 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6" style={{ marginTop: '0' }}>
        <button 
          onClick={() => router.push('/puzzles')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors text-lg"
        >
          <ChevronLeft /> К Дереву Навыков
        </button>
        <div className="flex items-center gap-3">
          {/* Rating Circle */}
          <div className="flex flex-col items-center gap-1">
            <div className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[14px] font-black text-white transition-all active:scale-95 hover:bg-white/10 cursor-help relative group">
              {puzzle.rating}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 border border-white/10">
                Puzzle Rating
              </div>
            </div>
            <span className="text-[9px] font-bold text-gray-500 uppercase tracking-tighter">ELO</span>
          </div>

          <div className="h-8 w-px bg-white/10 mx-1" />

          {/* Theme Circles */}
          <div className="flex items-center gap-3">
            {puzzle.themes.map((t: string) => {
              const getShortLabel = (theme: string) => {
                const low = theme.toLowerCase();
                if (low.includes('mate')) {
                  const n = theme.match(/\d+/) ? theme.match(/\d+/)?.[0] : (theme.includes('1') ? '1' : '');
                  return `M${n}`;
                }
                if (low === 'deflection') return 'D';
                if (low === 'middlegame') return 'MG';
                if (low === 'short') return 'S';
                if (low === 'long') return 'L';
                if (low === 'sacrifice') return 'Sac';
                if (low === 'crushing') return 'C';
                if (low === 'advantage') return 'Adv';
                if (low === 'endgame') return 'E';
                return theme.slice(0, 2).toUpperCase();
              };

              return (
                <div key={t} className="relative group flex items-center">
                  <div className="w-11 h-11 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[14px] font-black text-white transition-all active:scale-95 hover:bg-white/10 cursor-help">
                    {getShortLabel(t)}
                  </div>
                  {/* Tooltip */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-black text-[10px] rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 border border-white/10 shadow-2xl">
                    {t}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ width: '100%', maxWidth: '1100px', display: 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: '40px', background: 'var(--bg-card)', borderRadius: '24px', border: '1px solid var(--border)', overflow: 'hidden', boxShadow: '0 20px 50px rgba(0,0,0,0.3)', marginTop: '20px' }}>
        
        {/* Left Side: Visual Board */}
        <div style={{ background: 'rgba(0,0,0,0.2)', padding: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '100%', maxWidth: '500px' }}>
            <Chessboard 
              position={game.fen()} 
              onPieceDrop={onDrop}
              onPieceDragBegin={(piece, square) => {
                setMoveFrom(square as Square)
                getMoveOptions(square)
              }}
              onSquareClick={onSquareClick}
              customSquareStyles={optionSquares}
              boardOrientation={orientation}
              customDarkSquareStyle={{ backgroundColor: boardColors.dark }}
              customLightSquareStyle={{ backgroundColor: boardColors.light }}
              customPieces={customPieces}
              animationDuration={300}
            />
          </div>
        </div>

        {/* Right Side: Sidebar / Status */}
        <div style={{ padding: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center', borderLeft: '1px solid var(--border)' }}>
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '8px' }}>{puzzle.title}</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '32px' }}>
              Найдите лучший ход за {orientation === 'white' ? 'Белых' : 'Черных'}.
            </p>

            <div style={{ minHeight: '150px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center' }}>
              <AnimatePresence mode="wait">
                {status === 'playing' && (
                  <motion.div key="playing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    {moveIndex === 0 ? (
                      <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>Ожидание хода соперника...</p>
                    ) : moveIndex % 2 !== 0 ? (
                      <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--accent)' }}>Ваш ход!</p>
                    ) : (
                      <p style={{ fontSize: '1.1rem', color: 'var(--text-muted)' }}>Соперник думает...</p>
                    )}
                  </motion.div>
                )}

                {status === 'error' && (
                  <motion.div key="error" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <XCircle size={64} style={{ color: '#ef4444', marginBottom: '16px' }} />
                    <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white', marginBottom: '24px' }}>Неверный ход</p>
                    <button onClick={retry} style={{ padding: '12px 24px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '100px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', transition: 'all 0.2s' }} className="hover:bg-white/20">
                      <RefreshCw size={20} /> Попробовать снова
                    </button>
                  </motion.div>
                )}

                {status === 'success' && (
                  <motion.div key="success" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <CheckCircle size={64} style={{ color: '#22c55e', marginBottom: '16px' }} />
                    <p style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white', marginBottom: '8px' }}>Задача решена!</p>
                    <p style={{ color: '#4ade80', marginBottom: '24px', fontWeight: 600 }}>+10 Опыта</p>
                    <button onClick={() => router.push('/puzzles')} style={{ padding: '12px 32px', background: 'var(--accent)', color: 'black', borderRadius: '100px', fontWeight: 800, border: 'none', cursor: 'pointer', transition: 'all 0.2s', boxShadow: '0 0 20px rgba(99,102,241,0.4)' }} className="hover:scale-105">
                      Продолжить путь
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
