'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import dynamic from 'next/dynamic'
import { Chess } from 'chess.js'
import { Brain, ArrowLeft, ArrowRight as ArrowRightIcon, AlertTriangle, Briefcase, Target, Check, X, ArrowUpRight } from 'lucide-react'
import { getAllFens } from '@/lib/chess-utils'
import type { AIAnalysis, KeyMoment } from '@/lib/supabase'
import { getSeverityColor, getSeverityLabel } from '@/lib/aiCoach'
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts'
import { useGameTheme, BOARD_COLORS, getCustomPieces } from '@/lib/theme-context'

const Chessboard = dynamic(() => import('react-chessboard').then(m => m.Chessboard), { ssr: false })

const DEMO_PGN = `[Event "ChessMind Analysis Demo"]
[Site "ChessMind.app"]
[Date "2026.05.01"]
[Round "1"]
[White "ChessMind AI"]
[Black "Grandmaster"]
[Result "1/2-1/2"]

1. e4 e5 2. Nf3 Nc6 3. Bc4 Nf6 4. Ng5 d5 5. exd5 Na5 6. Bb5+ c6 7. dxc6 bxc6 8. Be2 h6 9. Nf3 e4 10. Ne5 Bd6 11. d4 exd3 12. Nxd3 Qc7 13. O-O O-O 14. Nc3 Bf5 15. Bf4 Bxf4 16. Nxf4 Rad8 17. Qd2 Nb7 18. Rad1 Nd6 19. Nd3 Rfe8 20. b3 Ne4 21. Nxe4 Bxe4 22. f3 Bg6 23. Nf4 Bh7 24. Rfe1 Qd7 25. Bf1 Rxe1 26. Rxe1 Re8 27. Rxe8+ Qxe8 1/2-1/2`

export default function AnalysisPage() {
  const params = useParams()
  const gameId = params.gameId as string
  const { boardTheme, pieceTheme } = useGameTheme()
  const boardColors = BOARD_COLORS[boardTheme]

  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState<'overview' | 'moments' | 'replay'>('overview')
  const [currentMomentIdx, setCurrentMomentIdx] = useState(0)
  const [replayMoveIdx, setReplayMoveIdx] = useState(0)
  const [fens, setFens] = useState<string[]>([])
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [optionRevealed, setOptionRevealed] = useState(false)
  const [replayProgress, setReplayProgress] = useState(0)
  const [showDemoFallback, setShowDemoFallback] = useState(false)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        let pgn = DEMO_PGN
        let result = 'draw'
        let playerColor: 'white' | 'black' = 'white'

        if (gameId !== 'demo') {
          const gameRes = await fetch(`/api/games?id=${gameId}`)
          if (gameRes.ok) {
            const game = await gameRes.json()
            pgn = game.pgn || DEMO_PGN
            result = game.result || 'draw'
            playerColor = game.white_player_id ? 'white' : 'black'
            if (game.ai_analysis) {
              setAnalysis(game.ai_analysis)
              setFens(getAllFens(pgn))
              setLoading(false)
              return
            }
          }
        }

        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pgn, playerColor, result }),
          signal: AbortSignal.timeout(90000)
        })
        
        if (!res.ok) {
          if (res.status === 504 || res.status === 408) {
            throw new Error('TIMEOUT')
          }
          throw new Error('API request failed')
        }

        // Read the stream
        const reader = res.body?.getReader()
        if (!reader) throw new Error('No response body')
        
        let accumulatedText = ''
        const decoder = new TextDecoder()
        
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          accumulatedText += decoder.decode(value, { stream: true })
        }

        // Clean up any potential markdown formatting if the model slipped it in
        const firstBrace = accumulatedText.indexOf('{')
        const lastBrace = accumulatedText.lastIndexOf('}')
        if (firstBrace === -1 || lastBrace === -1) {
          throw new Error('Malformed analysis data (No JSON found)')
        }
        
        const jsonStr = accumulatedText.substring(firstBrace, lastBrace + 1)
        const data: AIAnalysis = JSON.parse(jsonStr)
        
        // Final sanity check for required fields
        if (!data || !data.cognitiveProfile || !data.keyMoments) {
          throw new Error('Malformed analysis data (Missing fields)')
        }

        setAnalysis(data)
        setFens(getAllFens(pgn))
      } catch (e: any) {
        console.error('Analysis error:', e)
        let errorReason = 'ИИ временно недоступен. Показаны демо-данные для ознакомления с интерфейсом.'
        if (e.message === 'TIMEOUT' || e.name === 'AbortError' || e.name === 'TimeoutError') {
           errorReason = 'ИИ не успел ответить вовремя. Показан демо-анализ. Попробуйте запросить анализ снова через несколько минут.'
        }
        
        // Fallback: show demo data with warning banner instead of dead error screen
        const mockAnalysis: AIAnalysis = {
          thinkingStyle: e.message === 'TIMEOUT' || e.name === 'TimeoutError' ? 'Timeout Error' : 'Анализ недоступен',
          styleSummary: errorReason,
          overallScore: 70,
          isDemo: true,
          keyMoments: [
            { moveNumber: 5, fen: 'rnbqkb1r/pppp1ppp/5n2/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', playerMove: 'Ход конём', betterMove: 'Развить слона', betterMoveAlgebraic: 'Bc4', cognitiveInsight: 'Агрессивный стиль — немедленное давление.', interviewParallel: 'Прямолинейность помогает в переговорах.', severity: 'inaccuracy', options: [{label:'A',move:'Bc4',description:'Активный слон'},{label:'B',move:'Nc3',description:'Развить коня'},{label:'C',move:'d3',description:'Укрепить центр'}], correctOption: 'A' },
            { moveNumber: 10, fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQK2R w KQkq - 0 6', playerMove: 'Рокировка', betterMove: 'Атака в центре', betterMoveAlgebraic: 'd4', cognitiveInsight: 'Осторожность в критический момент.', interviewParallel: 'Выбор безопасного решения вместо оптимального.', severity: 'mistake', options: [{label:'A',move:'d4',description:'Прорыв в центре'},{label:'B',move:'O-O',description:'Рокировка'},{label:'C',move:'Be3',description:'Активный слон'}], correctOption: 'A' },
            { moveNumber: 18, fen: 'r4rk1/ppp2ppp/2nb1n2/q2p4/3P4/P1PB1N2/1P3PPP/R2QR1K1 w - - 0 11', playerMove: 'Пассивная защита', betterMove: 'Активизация ладьи', betterMoveAlgebraic: 'Re5', cognitiveInsight: 'Усталость в эндшпиле снижает качество решений.', interviewParallel: 'В конце долгих переговоров легко упустить детали.', severity: 'blunder', options: [{label:'A',move:'Re5',description:'Активная ладья'},{label:'B',move:'Qd2',description:'Централизация ферзя'},{label:'C',move:'Rd1',description:'Пассивная защита'}], correctOption: 'A' },
          ],
          strengthPattern: 'Быстрое тактическое мышление и смелые атаки.',
          growthArea: 'Работайте над долгосрочным стратегическим планированием.',
          cognitiveProfile: { riskTaking: 72, patience: 40, creativity: 65, pressureHandling: 58, strategicDepth: 48 },
        }
        setAnalysis(mockAnalysis)
        setFens(getAllFens(DEMO_PGN))
        setShowDemoFallback(true)
      }
      setLoading(false)
    }
    load()
  }, [gameId])

  const handleOptionSelect = (label: string) => {
    if (optionRevealed) return
    setSelectedOption(label)
    setOptionRevealed(true)
  }

  const nextMoment = () => {
    if (!analysis || !analysis.keyMoments) return
    if (currentMomentIdx < analysis.keyMoments.length - 1) {
      setCurrentMomentIdx(p => p + 1)
      setSelectedOption(null)
      setOptionRevealed(false)
      setReplayProgress(currentMomentIdx + 1)
    }
  }

  const currentMoment: KeyMoment | undefined = analysis?.keyMoments?.[currentMomentIdx]

  if (loading) return <LoadingSkeleton />

  if (!analysis || !analysis.keyMoments || analysis.keyMoments.length === 0) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 24px' }}>
      <div style={{ textAlign: 'center' }}>
        <AlertTriangle size={48} style={{ margin: '0 auto 16px', color: 'var(--text-muted)' }} />
        <h2 style={{ marginBottom: '8px' }}>Анализ недоступен</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Не удалось получить корректные данные анализа. Попробуйте загрузить партию еще раз.</p>
      </div>
    </div>
  )

  const radarData = [
    { subject: 'Риск', value: analysis.cognitiveProfile?.riskTaking || 0 },
    { subject: 'Терпение', value: analysis.cognitiveProfile?.patience || 0 },
    { subject: 'Креативность', value: analysis.cognitiveProfile?.creativity || 0 },
    { subject: 'Давление', value: analysis.cognitiveProfile?.pressureHandling || 0 },
    { subject: 'Стратегия', value: analysis.cognitiveProfile?.strategicDepth || 0 },
  ]

  return (
    <div style={{ minHeight: '100vh', padding: '100px 24px 60px' }}>
      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* AI Timeout Warning Banner */}
        {showDemoFallback && (
          <div style={{ marginBottom: '24px', padding: '14px 20px', borderRadius: '12px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertTriangle size={18} style={{ color: '#f59e0b', flexShrink: 0 }} />
            <div>
              <span style={{ color: '#f59e0b', fontWeight: 600, fontSize: '14px' }}>ИИ не успел ответить вовремя. </span>
              <span style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Показан демо-анализ. Попробуйте запросить анализ снова через несколько минут.</span>
            </div>
          </div>
        )}
        {/* Header Section */}
        <div style={{ marginBottom: '48px', position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '32px' }}>
            <div style={{ flex: '1', minWidth: '300px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'linear-gradient(135deg, rgba(99,102,241,0.1), rgba(139,92,246,0.1))', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '100px', padding: '6px 16px', fontSize: '13px', fontWeight: 600, color: '#a5b4fc', backdropFilter: 'blur(10px)' }}>
                  <Brain size={14} />
                  {analysis.thinkingStyle?.split(' ').slice(0, 2).join(' ') || 'Стиль игры'}
                </div>
                {!analysis.isDemo && (
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e' }} />
                    Powered by NVIDIA Mistral Nemotron
                  </div>
                )}
              </div>
              <h1 style={{ fontSize: '2.8rem', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '16px', lineHeight: 1.1, background: 'linear-gradient(to bottom, #fff, #a5b4fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                AI-коучинг: <span style={{ color: '#fff', WebkitTextFillColor: 'initial' }}>Разбор игры</span>
              </h1>
              <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', lineHeight: 1.7, fontSize: '1.05rem', fontWeight: 450 }}>
                {analysis.styleSummary}
              </p>
            </div>

            {/* Score Ring */}
            <div style={{ position: 'relative', width: '140px', height: '140px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.05)', boxShadow: 'inset 0 0 20px rgba(0,0,0,0.2)' }}>
              <svg width="140" height="140" style={{ transform: 'rotate(-90deg)', position: 'absolute' }}>
                <circle cx="70" cy="70" r="62" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                <circle cx="70" cy="70" r="62" fill="none" stroke="url(#score-gradient)" strokeWidth="8" strokeDasharray="389.5" strokeDashoffset={389.5 - (389.5 * (analysis.overallScore || 0)) / 100} strokeLinecap="round" style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.4, 0, 0.2, 1)' }} />
                <defs>
                  <linearGradient id="score-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="100%" stopColor="#8b5cf6" />
                  </linearGradient>
                </defs>
              </svg>
              <div style={{ textAlign: 'center', zIndex: 1 }}>
                <div style={{ fontSize: '2.8rem', fontWeight: 800, color: '#fff', lineHeight: 1, fontFamily: 'JetBrains Mono, monospace', letterSpacing: '-0.05em' }}>
                  {analysis.overallScore || 0}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: '4px', fontWeight: 700 }}>Балл игры</div>
              </div>
            </div>
          </div>

          {analysis.isDemo && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 24px', borderRadius: '14px', background: 'linear-gradient(90deg, rgba(245,158,11,0.08), transparent)', border: '1px solid rgba(245,158,11,0.15)', color: '#f59e0b', fontSize: '14px', fontWeight: 500, marginTop: '32px', backdropFilter: 'blur(5px)' }}>
              <AlertTriangle size={18} /> 
              <span>
                {analysis?.error === 'KEY_MISSING' ? 'Ошибка: Ключ NVIDIA_API_KEY не найден в системе. Проверьте настройки Vercel.' : 
                 analysis?.error?.startsWith('HTTP_401') ? 'Ошибка: Неверный ключ NVIDIA (401). Проверьте правильность nvapi-...' :
                 analysis?.error?.startsWith('HTTP_429') ? 'Ошибка: Лимиты NVIDIA исчерпаны (429). Попробуйте позже.' :
                 analysis?.error ? `Системная ошибка (${analysis?.error}). Используются демо-данные.` :
                 showDemoFallback ? 'ИИ не смог обработать вашу партию. Показаны демо-данные.' :
                 'Это демонстрационные данные. Чтобы получить реальный разбор от NVIDIA Llama, настройте NVIDIA_API_KEY.'}
              </span>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '6px', marginBottom: '40px', background: 'rgba(255,255,255,0.03)', borderRadius: '14px', padding: '5px', width: 'fit-content', border: '1px solid rgba(255,255,255,0.05)' }}>
          {([['overview', 'Обзор'], ['moments', 'Ключевые моменты'], ['replay', 'Режим практики']] as const).map(([id, label]) => (
            <button key={id} onClick={() => setActiveSection(id)}
              style={{ 
                padding: '10px 24px', 
                borderRadius: '10px', 
                fontSize: '14px', 
                fontWeight: 600, 
                cursor: 'pointer', 
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', 
                background: activeSection === id ? 'rgba(99,102,241,0.15)' : 'transparent', 
                color: activeSection === id ? '#fff' : 'var(--text-secondary)', 
                boxShadow: activeSection === id ? '0 4px 12px rgba(0,0,0,0.1)' : 'none', 
                border: activeSection === id ? '1px solid rgba(99,102,241,0.2)' : '1px solid transparent' 
              }}>
              {label}
            </button>
          ))}
        </div>

        {/* SECTION A: Overview */}
        {activeSection === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            {/* Cognitive radar */}
            <div className="card" style={{ padding: '28px' }}>
              <h3 style={{ fontWeight: 700, marginBottom: '4px' }}>Когнитивный профиль</h3>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '24px' }}>Ваш стиль мышления по 5 осям</p>
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.06)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                  <Radar name="Вы" dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)' }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Strengths & growth */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="card" style={{ padding: '24px', flex: 1 }}>
                <div style={{ fontSize: '11px', color: '#22c55e', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}><Check size={12} /> Сильная сторона</div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>{analysis.strengthPattern}</p>
              </div>
              <div className="card" style={{ padding: '24px', flex: 1, borderLeft: '3px solid #f59e0b' }}>
                <div style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '4px' }}><ArrowUpRight size={12} /> Зона роста</div>
                <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.95rem' }}>{analysis.growthArea}</p>
              </div>
              <div className="card" style={{ padding: '24px', background: 'rgba(99,102,241,0.04)' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>Профиль по осям</div>
                {radarData.map(({ subject, value }) => (
                  <div key={subject} style={{ marginBottom: '10px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{subject}</span>
                      <span style={{ fontWeight: 600, color: '#6366f1', fontFamily: 'JetBrains Mono, monospace' }}>{value}</span>
                    </div>
                    <div style={{ height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${value}%`, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', borderRadius: '2px', transition: 'width 1s ease' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SECTION B: Key Moments */}
        {activeSection === 'moments' && (
          <div style={{ display: 'flex', gap: '24px' }}>
            {/* Tracing beam sidebar */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0, paddingTop: '12px' }}>
              {analysis.keyMoments.map((m, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: i <= currentMomentIdx ? '#6366f1' : 'var(--bg-card)', border: `2px solid ${i <= currentMomentIdx ? '#6366f1' : 'var(--border)'}`, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, color: i <= currentMomentIdx ? '#fff' : 'var(--text-muted)' }}
                    onClick={() => setCurrentMomentIdx(i)}>
                    {i + 1}
                  </div>
                  {i < 2 && <div style={{ width: '2px', height: '120px', background: i < currentMomentIdx ? '#6366f1' : 'var(--border)', transition: 'background 0.5s' }} />}
                </div>
              ))}
            </div>

            {/* Cards */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {analysis.keyMoments.map((moment, i) => (
                <MomentCard key={i} moment={moment} index={i} isActive={i === currentMomentIdx} onClick={() => setCurrentMomentIdx(i)} fen={fens[moment.moveNumber] || moment.fen} />
              ))}
            </div>
          </div>
        )}

        {/* SECTION C: Decision Replay */}
        {activeSection === 'replay' && currentMoment && currentMoment.options?.length > 0 && (
          <div>
            {/* Progress */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '28px' }}>
              <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Момент {currentMomentIdx + 1} / {analysis.keyMoments.length}</div>
              <div style={{ flex: 1, height: '4px', background: 'rgba(255,255,255,0.06)', borderRadius: '2px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${((currentMomentIdx + 1) / analysis.keyMoments.length) * 100}%`, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', transition: 'width 0.5s ease' }} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '32px', alignItems: 'start' }}>
              {/* Board */}
              <div>
                <div className="chess-board-wrapper" style={{ width: '320px' }}>
                  <Chessboard
                    position={fens[currentMoment.moveNumber] || currentMoment.fen}
                    arePiecesDraggable={false}
                    customDarkSquareStyle={{ backgroundColor: boardColors.dark }}
                    customLightSquareStyle={{ backgroundColor: boardColors.light }}
                    customPieces={getCustomPieces(pieceTheme)}
                    customBoardStyle={{ borderRadius: '4px', boxShadow: '0 5px 15px rgba(0,0,0,0.5)' }}
                    boardWidth={320}
                  />
                </div>
                <div style={{ marginTop: '12px', textAlign: 'center', fontFamily: 'JetBrains Mono, monospace', fontSize: '13px', color: 'var(--text-muted)' }}>Ход {currentMoment.moveNumber}</div>
              </div>

              {/* Options */}
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>Что бы вы сыграли?</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '24px' }}>Выберите лучший ход в этой позиции</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
                  {(currentMoment.options || []).map((opt, oi) => {
                    const isCorrect = opt.label === currentMoment.correctOption
                    const isSelected = opt.label === selectedOption
                    let cardClass = 'option-card'
                    if (optionRevealed) {
                      if (isCorrect) cardClass += ' correct'
                      else if (isSelected) cardClass += ' wrong'
                    } else if (isSelected) {
                      cardClass += ' selected'
                    }

                    return (
                      <div key={oi} className={cardClass} onClick={() => handleOptionSelect(opt.label)}
                        style={{ animationDelay: `${oi * 0.1}s` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '28px', height: '28px', borderRadius: '8px', background: optionRevealed ? (isCorrect ? 'rgba(34,197,94,0.2)' : isSelected ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.05)') : 'rgba(99,102,241,0.15)', border: `1px solid ${optionRevealed ? (isCorrect ? 'rgba(34,197,94,0.4)' : isSelected ? 'rgba(239,68,68,0.4)' : 'var(--border)') : 'rgba(99,102,241,0.3)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px', color: optionRevealed ? (isCorrect ? '#22c55e' : isSelected ? '#ef4444' : 'var(--text-muted)') : '#a5b4fc', flexShrink: 0 }}>
                            {opt.label}
                          </div>
                          <div>
                            <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '14px', fontWeight: 600, marginBottom: '2px' }}>{opt.move}</div>
                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{opt.description}</div>
                          </div>
                          {optionRevealed && isCorrect && <div style={{ marginLeft: 'auto', color: '#22c55e' }}><Check size={18} /></div>}
                          {optionRevealed && isSelected && !isCorrect && <div style={{ marginLeft: 'auto', color: '#ef4444' }}><X size={18} /></div>}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {optionRevealed && (
                  <div style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: '12px', padding: '20px', marginBottom: '20px' }}>
                    <div style={{ fontSize: '12px', color: '#a5b4fc', fontWeight: 600, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}><Brain size={14} /> Когнитивный паттерн</div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.7, marginBottom: '12px' }}>{currentMoment.cognitiveInsight}</p>
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
                      <div style={{ fontSize: '12px', color: '#8b5cf6', fontWeight: 600, marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}><Briefcase size={14} /> На интервью</div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: 1.6 }}>{currentMoment.interviewParallel}</p>
                    </div>
                  </div>
                )}

                {optionRevealed && currentMomentIdx < analysis.keyMoments.length - 1 && (
                  <button onClick={nextMoment} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', color: '#fff' }}>
                    Следующий момент <ArrowRightIcon size={16} />
                  </button>
                )}

                {optionRevealed && currentMomentIdx === analysis.keyMoments.length - 1 && (
                  <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '12px', padding: '20px', textAlign: 'center' }}>
                    <Target size={32} style={{ margin: '0 auto 8px', color: '#22c55e' }} />
                    <div style={{ fontWeight: 700, marginBottom: '8px' }}>Реплей завершён!</div>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Вы разобрали все ключевые решения этой партии</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function MomentCard({ moment, index, isActive, onClick, fen }: { moment: KeyMoment; index: number; isActive: boolean; onClick: () => void; fen: string }) {
  const { boardTheme, pieceTheme } = useGameTheme()
  const boardColors = BOARD_COLORS[boardTheme]
  const color = getSeverityColor(moment.severity)
  return (
    <div className="blur-fade-in" style={{ animationDelay: `${index * 0.1}s`, border: `1px solid ${isActive ? 'rgba(99,102,241,0.3)' : 'var(--border)'}`, borderLeft: `3px solid ${color}`, borderRadius: '16px', padding: '24px', background: isActive ? 'rgba(99,102,241,0.04)' : 'var(--bg-card)', cursor: 'pointer', transition: 'all 0.2s' }}
      onClick={onClick}>
      <div style={{ display: 'flex', gap: '20px' }}>
        <div style={{ flexShrink: 0 }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>
            <Chessboard 
              position={fen} 
              arePiecesDraggable={false} 
              boardWidth={80} 
              customDarkSquareStyle={{ backgroundColor: boardColors.dark }} 
              customLightSquareStyle={{ backgroundColor: boardColors.light }}
              customPieces={getCustomPieces(pieceTheme)}
            />
          </div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color }}>
              {getSeverityLabel(moment.severity)}
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'JetBrains Mono, monospace' }}>Ход {moment.moveNumber}</span>
          </div>
          <div style={{ fontWeight: 600, marginBottom: '8px' }}>{moment.playerMove}</div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '10px' }}>{moment.cognitiveInsight}</p>
          <div style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.1)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.83rem', color: '#a5b4fc', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Briefcase size={14} /> {moment.interviewParallel}
          </div>
        </div>
      </div>
    </div>
  )
}

function LoadingSkeleton() {
  return (
    <div style={{ minHeight: '100vh', padding: '100px 24px 60px', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
        <Brain size={24} style={{ color: '#6366f1' }} className="skeleton" />
        <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>ChessMind AI анализирует вашу партию...</div>
      </div>
      <div style={{ height: '40px', borderRadius: '100px', width: '200px', marginBottom: '20px' }} className="skeleton" />
      <div style={{ height: '60px', borderRadius: '12px', marginBottom: '12px' }} className="skeleton" />
      <div style={{ height: '40px', borderRadius: '12px', width: '80%', marginBottom: '32px' }} className="skeleton" />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
        <div style={{ height: '320px', borderRadius: '16px' }} className="skeleton" />
        <div style={{ height: '320px', borderRadius: '16px' }} className="skeleton" />
      </div>
    </div>
  )
}
