import { NextRequest, NextResponse } from 'next/server'
import { Chess } from 'chess.js'
import { GoogleGenerativeAI } from '@google/generative-ai'
import type { AIAnalysis } from '@/lib/supabase'

export const runtime = 'nodejs'
export const maxDuration = 300 // Max 5 mins for Pro plan

export async function POST(request: NextRequest) {
  try {
    const { pgn, playerColor, result, evaluations } = await request.json()

    if (!pgn || !playerColor || !result) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const game = new Chess()
    // Clean PGN for chess.js - it prefers standard format
    const cleanedPgn = pgn.trim()
    try {
      game.loadPgn(cleanedPgn)
    } catch (e) {
      console.warn('Initial PGN load failed, trying move-only load')
      const movesOnly = pgn.replace(/\[.*?\]/g, '').trim()
      try { game.loadPgn(movesOnly) } catch(e2) {
         return NextResponse.json({ error: 'INVALID_PGN', details: e2 instanceof Error ? e2.message : String(e2) }, { status: 400 })
      }
    }

    const apiKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY || '').trim()
    if (!apiKey) {
      return NextResponse.json({ error: 'GEMINI_KEY_MISSING' }, { status: 500 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: {
        temperature: 0.1,
        responseMimeType: "application/json",
      }
    })

    const history = game.history()
    const moveCount = history.length
    const fullHistoryStr = history.map((m, i) => `${i % 2 === 0 ? Math.floor(i / 2) + 1 + '.' : ''}${m}`).join(' ')
    const gameResult = result || 'unknown'

    // Format evaluations for Gemini if provided
    const evalSummary = evaluations 
      ? `Engine Evaluations (Stockfish): ${evaluations.map((e: any, i: number) => `Ply ${i+1} (${history[i]}): ${e.score > 0 ? '+' : ''}${e.score}`).join(', ')}`
      : 'No engine evaluations provided.'

    const systemPrompt = `You are an Elite Chess Coach. Analyze the provided game and return ONLY valid JSON in Russian.
CRITICAL INSTRUCTIONS:
1. The game has EXACTLY ${moveCount} plies. THE MOVE HISTORY IS: ${fullHistoryStr}.
2. START your analysis by reviewing the actual moves provided. If the game started with "1. e4", you MUST recognize that.
3. If the game was short (under 10 plies), explain that it was an early termination or opening trap.
4. For keyMoments, focus on moves where the engine evaluation changed significantly or where a thematic mistake was made.
5. If "evaluations" are provided, use them to identify inaccuracies/mistakes/blunders precisely.
6. NEVER mention moves that didn't happen. 
7. DO NOT mention "Nf3" as the first move if the history shows "1. e4".`

    const userPrompt = `Game Analysis Data:
Player Color: ${playerColor}
Result: ${gameResult}
Full Move History: ${fullHistoryStr}
Total Plies: ${moveCount}
${evalSummary}

Task: Return a comprehensive cognitive and strategic breakdown in JSON format.
JSON structure:
{
  "thinkingStyle": "Label (e.g. 'Осторожный дебютант')",
  "styleSummary": "Detailed game summary in Russian. Mention the specific opening and why it ended early if applicable.",
  "overallScore": 0-100,
  "strengthPattern": "Specific strength seen in the moves",
  "growthArea": "What the player should work on",
  "cognitiveProfile": {"riskTaking":0-100,"patience":0-100,"creativity":0-100,"pressureHandling":0-100,"strategicDepth":0-100},
  "keyMoments": [
    {
      "moveNumber": (Actual move number),
      "playerMove": "The move from history",
      "betterMove": "Better alternative (SAN)",
      "betterMoveAlgebraic": "UCI",
      "cognitiveInsight": "Why this happened (psychological/strategic)",
      "interviewParallel": "How this relates to business/career decisions",
      "severity": "inaccuracy" | "mistake" | "blunder",
      "options": [{"label": "A", "move": "SAN", "description": "Why A"}, ...],
      "correctOption": "A"
    }
  ]
}`

    // Use streaming for long responses
    const resultStream = await model.generateContentStream([systemPrompt, userPrompt])
    
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of resultStream.stream) {
            const text = chunk.text()
            if (text) {
              controller.enqueue(new TextEncoder().encode(text))
            }
          }
        } catch (error) {
          controller.error(error)
        } finally {
          controller.close()
        }
      }
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error: any) {
    console.error('Gemini error:', error)
    return NextResponse.json({ error: error.message || 'INTERNAL_SERVER_ERROR' }, { status: 500 })
  }
}
