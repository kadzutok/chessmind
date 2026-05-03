import { NextRequest, NextResponse } from 'next/server'

import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

async function getSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set(name: string, value: string, options: any) {
          try {
            cookieStore.set({ name, value, ...options })
          } catch (error) {
            // Handle edge cases where cookieStore might not be writable
          }
        },
        remove(name: string, options: any) {
          try {
            cookieStore.set({ name, value: '', ...options })
          } catch (error) {
            // Handle edge cases
          }
        },
      },
    }
  )
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll().map(c => ({ name: c.name, value: c.value })) },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
          },
        },
      }
    )

    // Admin client to bypass RLS (using standard supabase-js for stability)
    const supabaseAdmin = process.env.SUPABASE_SERVICE_ROLE_KEY 
      ? createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY,
          { auth: { persistSession: false } }
        )
      : null;

    const body = await request.json()
    const { white_player_id, black_player_id, pgn, result, game_mode, room_id, ai_analysis } = body
    
    // Sanitize IDs: guests should be NULL to avoid foreign key violations
    const sanitizeId = (id: string | null) => (id && id.startsWith('guest_')) ? null : id
    const wId = sanitizeId(white_player_id)
    const bId = sanitizeId(black_player_id)
    
    // Ensure profiles exist for registered users to avoid FK violations
    const ensureProfile = async (id: string | null, label: string) => {
      if (!id) return;
      try {
        const client = supabaseAdmin || supabase;
        const method = supabaseAdmin ? 'ADMIN' : 'ANON';
        
        console.log(`[API/Games] Ensuring ${label} profile: ${id} (${method})`);
        
        const { error: upsertError } = await client.from('profiles').upsert({ 
          id, 
          username: `user_${id.slice(0, 5)}_${Math.floor(Math.random() * 1000)}` 
        }, { onConflict: 'id', ignoreDuplicates: true })
        
        if (upsertError) {
          console.error(`[API/Games] ${label} upsert failed:`, upsertError.message);
        } else {
          // Double check it's actually there
          const { data } = await client.from('profiles').select('id').eq('id', id).maybeSingle();
          if (data) {
            console.log(`[API/Games] ${label} profile VERIFIED.`);
          } else {
            console.error(`[API/Games] ${label} profile NOT FOUND after upsert!`);
          }
        }
      } catch (err) {
        console.error(`[API/Games] Exception in ensureProfile for ${label}:`, err);
      }
    }
    
    await ensureProfile(wId, 'White')
    await ensureProfile(bId, 'Black')
    
    console.log(`[API/Games] Profiles check complete. White: ${wId}, Black: ${bId}. Proceeding to insert game.`);

    // Check for duplicates in multiplayer
    if (room_id && game_mode === 'multiplayer') {
      const { data: existing } = await supabase
        .from('games')
        .select('*')
        .eq('room_id', room_id)
        .maybeSingle()
      
      if (existing) {
        return NextResponse.json(existing)
      }
    }

    // Check if profiles actually exist
    const { data: whiteProfile } = await supabase.from('profiles').select('id').eq('id', wId).maybeSingle()
    const { data: blackProfile } = await supabase.from('profiles').select('id').eq('id', bId).maybeSingle()

    if (wId && !whiteProfile) {
      console.warn(`[API/Games] White player profile (${wId}) missing! History might fail.`);
    }
    if (bId && !blackProfile) {
      console.warn(`[API/Games] Black player profile (${bId}) missing! History might fail.`);
    }

    const { data, error } = await supabase
      .from('games')
      .insert({ 
        white_player_id: wId, 
        black_player_id: bId, 
        pgn, 
        result, 
        game_mode, 
        room_id, 
        ai_analysis 
      })
      .select()
      .single()

    if (error) {
      console.error('Database insertion error details:', JSON.stringify(error, null, 2))
      return NextResponse.json({ 
        error: error.message,
        details: 'Ensure both players have profiles in the public.profiles table.'
      }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('Save game error:', error)
    return NextResponse.json({ error: error.message || 'Unknown error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const gameId = searchParams.get('id')

  if (!gameId || gameId === 'demo') {
    return NextResponse.json({ id: 'demo', pgn: '', result: 'draw', game_mode: 'vs_ai' })
  }

  try {
    const supabase = await getSupabase()
    const { data, error } = await supabase.from('games').select('*').eq('id', gameId).single()
    if (error) throw error
    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: 'Game not found' }, { status: 404 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await getSupabase()
    const { id, ai_analysis } = await request.json()
    console.log(`[API/Games] PATCH analysis for game ID: ${id}`);
    
    if (!id || !ai_analysis) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const supabaseAdmin = process.env.SUPABASE_SERVICE_ROLE_KEY 
      ? createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.SUPABASE_SERVICE_ROLE_KEY,
          { auth: { persistSession: false } }
        )
      : null;

    const client = supabaseAdmin || supabase
    const { data, error } = await client
      .from('games')
      .update({ ai_analysis })
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('Update analysis error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json(data)
  } catch (error: any) {
    console.error('PATCH route error:', error)
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
