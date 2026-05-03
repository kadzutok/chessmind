'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Heart, MessageCircle, Share2, Play, Pause, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react'

interface Short {
  id: string
  video_url: string
  title: string
  author_name: string
  likes_count: number
}

interface ShortsPlayerProps {
  short: Short
  isActive: boolean
}

export default function ShortsPlayer({ short, isActive }: ShortsPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const [progress, setProgress] = useState(0)

  // Управление воспроизведением при скролле
  useEffect(() => {
    if (!videoRef.current) return
    
    if (isActive) {
      videoRef.current.play().catch(e => console.log("Autoplay blocked", e))
      setIsPlaying(true)
    } else {
      videoRef.current.pause()
      setIsPlaying(false)
    }
  }, [isActive])

  const togglePlay = () => {
    if (!videoRef.current) return
    if (isPlaying) {
      videoRef.current.pause()
    } else {
      videoRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const handleTimeUpdate = () => {
    if (!videoRef.current) return
    const current = (videoRef.current.currentTime / videoRef.current.duration) * 100
    setProgress(current)
  }

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden">
      {/* Видео слой */}
      <video
        ref={videoRef}
        src={short.video_url}
        className="w-full h-full object-contain cursor-pointer"
        loop
        playsInline
        onTimeUpdate={handleTimeUpdate}
        onClick={togglePlay}
      />

      {/* Затемнение снизу для текста */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

      {/* Инфо о видео (слева снизу) */}
      <div className="absolute bottom-8 left-6 right-16 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold border-2 border-white/20">
              {short.author_name[1].toUpperCase()}
            </div>
            <span className="text-white font-bold text-lg drop-shadow-md">
              {short.author_name}
            </span>
          </div>
          <p className="text-white/90 text-sm line-clamp-2 max-w-[80%] drop-shadow-sm">
            {short.title}
          </p>
        </motion.div>
      </div>

      {/* Прогресс-бар */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-white/10 overflow-hidden">
        <motion.div 
          className="h-full bg-indigo-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Оверлей паузы */}
      <AnimatePresence>
        {!isPlaying && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.5 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none bg-black/10"
          >
            <div className="w-20 h-20 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
              <Play className="text-white fill-white ml-2" size={32} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Кнопка звука */}
      <button 
        onClick={() => setIsMuted(!isMuted)}
        className="absolute top-8 right-6 w-10 h-10 rounded-full bg-black/20 backdrop-blur-md flex items-center justify-center text-white border border-white/10 hover:bg-white/10 transition-colors"
      >
        {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
      </button>
    </div>
  )
}
