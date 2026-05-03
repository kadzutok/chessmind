import type { AIAnalysis } from './supabase'

export async function analyzeGame(
  pgn: string,
  playerColor: 'white' | 'black',
  result: string
): Promise<AIAnalysis> {
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ pgn, playerColor, result }),
  })

  if (!response.ok) {
    throw new Error('Analysis failed')
  }

  return response.json()
}



export function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'blunder': return '#ef4444'
    case 'mistake': return '#f59e0b'
    case 'inaccuracy': return '#eab308'
    default: return '#6366f1'
  }
}

export function getSeverityLabel(severity: string): string {
  switch (severity) {
    case 'blunder': return 'Грубая ошибка'
    case 'mistake': return 'Ошибка'
    case 'inaccuracy': return 'Неточность'
    default: return 'Момент'
  }
}
