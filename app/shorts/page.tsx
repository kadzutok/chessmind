'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import ShortsPlayer from '@/components/shorts/ShortsPlayer'
import { ChevronUp, ChevronDown, Loader2 } from 'lucide-react'

// Тестовые данные на случай если база пуста
const FALLBACK_SHORTS = [
  {
    id: 'sample-1',
    video_url: 'https://assets.mixkit.co/videos/preview/mixkit-playing-a-game-of-chess-40552-large.mp4',
    title: 'The Art of the Gambit. Strategic depth in every move.',
    author_name: '@grandmaster',
    likes_count: 1240
  },
  {
    id: 'sample-2',
    video_url: 'https://assets.mixkit.co/videos/preview/mixkit-chess-pieces-on-a-board-40555-large.mp4',
    title: 'Mastering the Endgame. Precision is everything.',
    author_name: '@chess_pro',
    likes_count: 850
  }
]

export default function ShortsPage() {
  const [shorts, setShorts] = useState<any[]>([])
  const [activeIndex, setActiveIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function fetchShorts() {
      try {
        const { data, error } = await supabase
          .from('shorts')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false })

        if (error) throw error
        
        if (data && data.length > 0) {
          setShorts(data)
        } else {
          setShorts(FALLBACK_SHORTS)
        }
      } catch (e) {
        console.error('Error fetching shorts:', e)
        setShorts(FALLBACK_SHORTS)
      } finally {
        setLoading(false)
      }
    }

    fetchShorts()
  }, [])

  // Обработка скролла для определения активного видео
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const scrollTop = e.currentTarget.scrollTop
    const height = e.currentTarget.clientHeight
    const index = Math.round(scrollTop / height)
    if (index !== activeIndex) {
      setActiveIndex(index)
    }
  }

  const scrollToIndex = (index: number) => {
    if (!containerRef.current || index < 0 || index >= shorts.length) return
    containerRef.current.scrollTo({
      top: index * containerRef.current.clientHeight,
      behavior: 'smooth'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center gap-4">
        <Loader2 className="text-indigo-500 animate-spin" size={48} />
        <p className="text-white/50 font-medium animate-pulse uppercase tracking-widest">Loading MindShorts...</p>
      </div>
    )
  }

  return (
    <div className="relative h-screen w-full bg-black overflow-hidden flex flex-col pt-[80px]">
      {/* Основной контейнер со Snap-скроллом */}
      <div 
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 w-full overflow-y-scroll snap-y snap-mandatory scrollbar-hide scroll-smooth"
      >
        {shorts.map((short, index) => (
          <section 
            key={short.id} 
            className="w-full h-full snap-start relative flex items-center justify-center bg-black"
            style={{ height: 'calc(100vh - 80px)' }}
          >
            <div className="relative w-full max-w-[500px] h-full shadow-[0_0_100px_rgba(79,70,229,0.1)] border-x border-white/5">
              <ShortsPlayer 
                short={short} 
                isActive={index === activeIndex} 
              />
            </div>
          </section>
        ))}
      </div>

      {/* Навигационные стрелки (только на десктопе) */}
      <div className="hidden lg:flex absolute right-12 top-1/2 -translate-y-1/2 flex-col gap-4 z-50">
        <button 
          onClick={() => scrollToIndex(activeIndex - 1)}
          disabled={activeIndex === 0}
          className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 disabled:opacity-20 transition-all"
        >
          <ChevronUp size={24} />
        </button>
        <button 
          onClick={() => scrollToIndex(activeIndex + 1)}
          disabled={activeIndex === shorts.length - 1}
          className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 disabled:opacity-20 transition-all"
        >
          <ChevronDown size={24} />
        </button>
      </div>

      {/* Индикаторы сбоку */}
      <div className="absolute left-6 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-50">
        {shorts.map((_, i) => (
          <div 
            key={i} 
            className={`w-1 transition-all duration-300 rounded-full ${i === activeIndex ? 'h-8 bg-indigo-500' : 'h-2 bg-white/20'}`}
          />
        ))}
      </div>

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  )
}
