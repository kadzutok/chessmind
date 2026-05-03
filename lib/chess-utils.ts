import { Chess } from 'chess.js'

export function parsePgnMoves(pgn: string): string[] {
  const chess = new Chess()
  try {
    chess.loadPgn(pgn)
    return chess.history()
  } catch {
    return []
  }
}

export function getFenAtMove(pgn: string, moveIndex: number): string {
  const chess = new Chess()
  try {
    chess.loadPgn(pgn)
    const history = chess.history({ verbose: true })
    
    const replay = new Chess()
    for (let i = 0; i <= moveIndex && i < history.length; i++) {
      replay.move(history[i])
    }
    return replay.fen()
  } catch {
    return 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
  }
}

export function getAllFens(pgn: string): string[] {
  const chess = new Chess()
  const fens: string[] = ['rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1']
  
  try {
    chess.loadPgn(pgn)
    const history = chess.history({ verbose: true })
    const replay = new Chess()
    
    for (const move of history) {
      replay.move(move)
      fens.push(replay.fen())
    }
  } catch {
    // return what we have
  }
  
  return fens
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function generateRoomId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

export function getResultText(result: string, playerColor: string): string {
  if (result === 'draw') return 'Ничья'
  if (result === playerColor) return 'Победа!'
  return 'Поражение'
}

export const CITIES = [
  'Алматы', 'Астана', 'Бишкек', 'Ташкент', 'Баку',
  'Тбилиси', 'Ереван', 'Минск', 'Киев', 'Москва',
]

export const COUNTRIES = [
  'Казахстан', 'Кыргызстан', 'Узбекистан', 'Азербайджан', 'Грузия',
  'Армения', 'Беларусь', 'Украина', 'Россия',
]

export const TIME_CONTROLS = [
  { label: '1 мин', value: 60 },
  { label: '3 мин', value: 180 },
  { label: '5 мин', value: 300 },
  { label: '10 мин', value: 600 },
  { label: '15 мин', value: 900 },
  { label: 'Без лимита', value: 0 },
]
