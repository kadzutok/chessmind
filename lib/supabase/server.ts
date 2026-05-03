import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

// Strip BOM (U+FEFF = 65279) that PowerShell adds when piping strings to CLI
const stripBOM = (s: string) => s.replace(/^\uFEFF/, '')

export const supabaseUrl = stripBOM(process.env.NEXT_PUBLIC_SUPABASE_URL || '')
export const supabaseAnonKey = stripBOM(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '')

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from Server Component — safe to ignore
          }
        },
      },
    }
  )
}
