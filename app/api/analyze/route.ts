import { NextRequest, NextResponse } from 'next/server'
import { Chess } from 'chess.js'
import type { AIAnalysis } from '@/lib/supabase'

export const runtime = 'nodejs'
export const maxDuration = 300 // Max 5 mins for Pro plan

export async function POST(request: NextRequest) {
  try {
    const { pgn, playerColor, result } = await request.json()

    if (!pgn || !playerColor || !result) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const game = new Chess()
    try {
      game.loadPgn(pgn)
    } catch (e) {
      // Basic fallback if PGN is slightly malformed
      const movesOnly = pgn.replace(/\{.*?\}/g, '').replace(/\d+\/2-\d+\/2|1-0|0-1|\*/g, '').trim()
      try { game.loadPgn(movesOnly) } catch(e2) {}
    }

    const nvidiaKey = (process.env.NVIDIA_API_KEY || '').trim()
    if (!nvidiaKey) {
      return NextResponse.json({ error: 'KEY_MISSING' }, { status: 500 })
    }

    const moveCount = game.history().length
    const shortMoves = game.history().slice(0, 40).join(' ')

    const systemPrompt = `You are ChessMind AI Coach. You analyze chess games and return ONLY a valid JSON object. ALL text values MUST be in Russian language. No markdown, no code fences.`
    const userPrompt = `Analyze this chess game and return ONLY a JSON object matching this exact schema:
{
  "thinkingStyle": "...",
  "styleSummary": "...",
  "overallScore": 80,
  "strengthPattern": "...",
  "growthArea": "...",
  "cognitiveProfile": {"riskTaking":70,"patience":50,"creativity":60,"pressureHandling":50,"strategicDepth":40},
  "keyMoments": [
    {
      "moveNumber": 10,
      "playerMove": "...",
      "betterMove": "...",
      "betterMoveAlgebraic": "Nf6",
      "cognitiveInsight": "...",
      "interviewParallel": "...",
      "severity": "mistake",
      "options": [
        {"label": "A", "move": "Nf6", "description": "..."},
        {"label": "B", "move": "d5", "description": "..."},
        {"label": "C", "move": "e5", "description": "..."}
      ],
      "correctOption": "A"
    }
  ]
}
Game: ${shortMoves}. Player: ${playerColor}. Result: ${result}. Return ONLY raw JSON in Russian.`

    // We use a ReadableStream to stream the response back to the client
    // This keeps the connection alive on Vercel beyond the 25s limit
    const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${nvidiaKey}`,
      },
      body: JSON.stringify({
        model: 'meta/llama-3.1-8b-instruct',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: 2000,
        temperature: 0.2,
        stream: true // Enable streaming!
      })
    })

    if (!response.ok) {
      return NextResponse.json({ error: `NVIDIA_ERROR_${response.status}` }, { status: response.status })
    }

    // Create a custom stream to transform the Server-Sent Events from NVIDIA into a clean text stream
    const stream = new ReadableStream({
      async start(controller) {
        const reader = response.body?.getReader()
        if (!reader) {
          controller.close()
          return
        }

        const decoder = new TextDecoder()
        let buffer = ''

        try {
          while (true) {
            const { done, value } = await reader.read()
            if (done) break

            buffer += decoder.decode(value, { stream: true })
            const lines = buffer.split('\n')
            buffer = lines.pop() || ''

            for (const line of lines) {
              const message = line.replace(/^data: /, '').trim()
              if (message === '[DONE]') continue
              if (!message) continue

              try {
                const parsed = JSON.parse(message)
                const content = parsed.choices?.[0]?.delta?.content
                if (content) {
                  controller.enqueue(new TextEncoder().encode(content))
                }
              } catch (e) {
                // Ignore parse errors for partial lines
              }
            }
          }
        } catch (error) {
          controller.error(error)
        } finally {
          controller.close()
        }
      }
    })

    // Return the stream with the correct headers
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Streaming error:', error)
    return NextResponse.json({ error: 'INTERNAL_SERVER_ERROR' }, { status: 500 })
  }
}
