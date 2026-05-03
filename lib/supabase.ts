import { createBrowserClient } from '@supabase/ssr'

// Strip BOM (U+FEFF) that PowerShell adds when piping strings — causes fetch header errors
const stripBOM = (s: string) => s.replace(/^\uFEFF/, '')

const supabaseUrl = stripBOM(process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co')
const supabaseAnonKey = stripBOM(
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  'placeholder_key'
)

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          username: string
          email: string | null
          city: string | null
          country: string
          rating: number
          games_played: number
          wins: number
          cognitive_profile: CognitiveProfile | null
          is_pro: boolean
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'created_at'>
        Update: Partial<Database['public']['Tables']['users']['Insert']>
      }
      games: {
        Row: {
          id: string
          white_player_id: string | null
          black_player_id: string | null
          pgn: string
          result: 'white' | 'black' | 'draw' | null
          game_mode: 'multiplayer' | 'vs_ai' | 'local' | null
          room_id: string | null
          ai_analysis: AIAnalysis | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['games']['Row'], 'id' | 'created_at'>
        Update: Partial<Database['public']['Tables']['games']['Insert']>
      }
    }
    Views: {
      leaderboard_by_city: {
        Row: {
          username: string
          rating: number
          city: string | null
          games_played: number
          wins: number
          city_rank: number
          global_rank: number
        }
      }
    }
  }
}

export interface CognitiveProfile {
  riskTaking: number
  patience: number
  creativity: number
  pressureHandling: number
  strategicDepth: number
}

export interface KeyMoment {
  moveNumber: number
  fen: string
  playerMove: string
  betterMove: string
  betterMoveAlgebraic: string
  cognitiveInsight: string
  interviewParallel: string
  severity: 'blunder' | 'mistake' | 'inaccuracy'
  options: Array<{
    label: string
    move: string
    description: string
  }>
  correctOption: string
}

export interface AIAnalysis {
  thinkingStyle: string
  styleSummary: string
  overallScore: number
  keyMoments: KeyMoment[]
  strengthPattern: string
  growthArea: string
  cognitiveProfile: CognitiveProfile
  isDemo?: boolean
  error?: string
}
