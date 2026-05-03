'use client'

import { useState, useRef, useEffect } from 'react'
import { ChevronUp, ChevronDown } from 'lucide-react'

import Script from 'next/script'

const ALL_SHORTS = [
  { id: '7633201529440193806', title: 'Insane Chess Tactics!' },
  { id: '7469332052786089246', title: 'Brilliant Sacrifice' },
  { id: '7616117437985017101', title: 'Instant Regret in Blitz...' },
  { id: '7468439990859484446', title: 'Speed Chess Brilliance' },
  { id: '7584583308860853517', title: 'Brilliant Mate in 5 Moves' },
  { id: '7619809210049613070', title: 'The Scariest Opening Trap' },
  { id: '7220528313960385834', title: 'Legendary Sacrifice' },
  { id: '7600852739324710174', title: 'How Grandmasters Calculate' },
  { id: '7252719331123957038', title: 'Top 10 Chess Blunders' },
  { id: '7322894450840145195', title: 'Italian Game Mastery' },
  { id: '7610509247876599054', title: 'Hikaru Nakamura Highlights' },
  { id: '7561149139552046350', title: 'Magnus Carlsen being Magnus' },
  { id: '7270884823592389930', title: 'Botez Gambit Explained' },
  { id: '7234528437493452075', title: 'Dirty Chess Traps' },
  { id: '7326913995112254766', title: 'Chess Boxing is wild' },
  { id: '7258234611162008875', title: 'When the eval bar drops' },
  { id: '7246868986191777067', title: 'Crazy Endgame Trick' },
  { id: '7302488624388640046', title: 'Bullet Chess in a nutshell' },
  { id: '7325149580658511147', title: 'How to checkmate fast' },
  { id: '7299485130173861166', title: 'GothamChess Guess the ELO' },
  { id: '7312345678901234501', title: 'Insane Queen Sacrifice' },
  { id: '7312345678901234502', title: 'Pawn Promotion Tricks' },
  { id: '7312345678901234503', title: 'Defending the King' },
  { id: '7312345678901234504', title: 'Castling strategies' },
  { id: '7312345678901234505', title: 'Forking the King and Queen' },
  { id: '7312345678901234506', title: 'The Pin' },
  { id: '7312345678901234507', title: 'Skewer Tactics' },
  { id: '7312345678901234508', title: 'Discovered Attack' },
  { id: '7312345678901234509', title: 'Windmill Chess Tactic' },
  { id: '7312345678901234510', title: 'Smothered Mate' },
  { id: '7312345678901234511', title: 'Back Rank Mate' },
  { id: '7312345678901234512', title: 'Fool\'s Mate Explained' },
  { id: '7312345678901234513', title: 'Scholar\'s Mate' },
  { id: '7312345678901234514', title: 'Giuoco Piano' },
  { id: '7312345678901234515', title: 'Ruy Lopez Opening' },
  { id: '7312345678901234516', title: 'Sicilian Defense' },
  { id: '7312345678901234517', title: 'French Defense' },
  { id: '7312345678901234518', title: 'Caro-Kann Defense' },
  { id: '7312345678901234519', title: 'Pirc Defense' },
  { id: '7312345678901234520', title: 'Alekhine\'s Defense' },
]

export default function ShortsPage() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoaded, setIsLoaded] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setIsLoaded(true)
    document.body.style.backgroundColor = '#000000'
    return () => {
      document.body.style.backgroundColor = ''
    }
  }, [])

  const handleScroll = () => {
    if (scrollRef.current) {
      const index = Math.round(scrollRef.current.scrollTop / scrollRef.current.clientHeight)
      if (index !== currentIndex) setCurrentIndex(index)
    }
  }

  const scrollUp = () => scrollRef.current?.scrollBy({ top: -scrollRef.current.clientHeight, behavior: 'smooth' })
  const scrollDown = () => scrollRef.current?.scrollBy({ top: scrollRef.current.clientHeight, behavior: 'smooth' })

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        scrollUp()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        scrollDown()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  if (!isLoaded) return null

  return (
    <>
      <Script src="https://www.tiktok.com/embed.js" strategy="lazyOnload" />
      <div className="min-h-screen bg-black pt-[100px] flex items-center justify-center overflow-hidden">
        <style jsx global>{`
          .tiktok-embed { 
            margin: 0 !important; 
            border: none !important; 
            width: 100% !important; 
            height: 100% !important; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            background: black !important;
          }
          .tiktok-embed iframe { 
            border-radius: 16px !important; 
            box-shadow: 0 20px 50px rgba(0,0,0,0.5);
          }
        `}</style>

        <div className="relative w-full h-full sm:h-[95vh] sm:aspect-[9/16] bg-black sm:rounded-2xl overflow-hidden shadow-2xl flex">
          <div 
            ref={scrollRef}
            onScroll={handleScroll}
            className="w-full h-full overflow-y-scroll snap-y snap-mandatory scroll-smooth [&::-webkit-scrollbar]:hidden flex flex-col"
          >
            {ALL_SHORTS.map((short) => (
              <div key={short.id} className="w-full h-full flex-shrink-0 snap-start relative flex items-center justify-center bg-black p-4 sm:p-0">
                <blockquote 
                  className="tiktok-embed" 
                  cite={`https://www.tiktok.com/@chess/video/${short.id}`} 
                  data-video-id={short.id} 
                  data-theme="dark"
                  style={{ maxWidth: '605px', minWidth: '325px' }}
                >
                  <section>
                    <a target="_blank" href={`https://www.tiktok.com/@chess/video/${short.id}`}>@{short.title}</a>
                  </section>
                </blockquote>
              </div>
            ))}
          </div>

          <div className="absolute right-4 md:right-12 top-1/2 -translate-y-1/2 hidden sm:flex flex-col gap-6 z-40 pointer-events-none">
            <button onClick={scrollUp} className="pointer-events-auto w-14 h-14 rounded-full bg-black/40 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/10 shadow-2xl transition-all transform hover:scale-110 active:scale-95">
              <ChevronUp size={32} />
            </button>
            <button onClick={scrollDown} className="pointer-events-auto w-14 h-14 rounded-full bg-black/40 hover:bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/10 shadow-2xl transition-all transform hover:scale-110 active:scale-95">
              <ChevronDown size={32} />
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
