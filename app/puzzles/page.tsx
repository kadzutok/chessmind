'use client'

import { useState, useEffect, useRef } from 'react'
import { motion, useMotionValue, useTransform } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Lock, Target, Plus, Minus, RotateCcw, Crosshair } from 'lucide-react'

import puzzlesData from './treeData.json'

const getShortLabel = (theme: string) => {
  const low = theme.toLowerCase();
  if (low.includes('mate')) {
    const n = theme.match(/\d+/) ? theme.match(/\d+/)?.[0] : (theme.includes('1') ? '1' : '');
    return `M${n}`;
  }
  if (low === 'deflection') return 'D';
  if (low === 'middlegame') return 'MG';
  if (low === 'short') return 'S';
  if (low === 'sacrifice') return 'Sac';
  return theme.slice(0, 1).toUpperCase();
};

export default function PuzzlesSkillTree() {
  const router = useRouter()
  const [unlockedLevels, setUnlockedLevels] = useState<string[]>(['node_0'])
  const [completedLevels, setCompletedLevels] = useState<string[]>([])

  // Pan and Zoom State
  const [scale, setScale] = useState(1)
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  useEffect(() => {
    const savedUnlocked = localStorage.getItem('chessmind_unlocked_puzzles')
    const savedCompleted = localStorage.getItem('chessmind_completed_puzzles')
    if (savedUnlocked) {
      const parsed = JSON.parse(savedUnlocked);
      // Ensure node_0 is always there if it's the new linear structure
      if (!parsed.includes('node_0')) parsed.push('node_0');
      setUnlockedLevels(parsed)
    }
    if (savedCompleted) setCompletedLevels(JSON.parse(savedCompleted))
  }, [])

  const handleZoom = (delta: number) => {
    setScale(prev => Math.min(Math.max(prev + delta, 0.3), 2))
  }

  const resetView = () => {
    setScale(1)
    x.set(0)
    y.set(0)
  }

  const centerOnCurrent = () => {
    // Find the latest completed node, or the first unlocked one
    const currentId = completedLevels.length > 0 
      ? completedLevels[completedLevels.length - 1] 
      : unlockedLevels[0];
    
    const node = puzzlesData.find(p => p.id === currentId);
    if (node) {
      const vH = 750; // Высота контейнера дерева
      const vW = 1000; // Примерная логическая ширина
      
      // Точный расчет для центрирования
      const nodePixelX = (node.x / 100) * CANVAS_WIDTH;
      const targetX = (vW / 2) - nodePixelX;
      const targetY = (vH / 2) - node.y;
      
      x.set(targetX);
      y.set(targetY);
      setScale(1);

      // Также прокрутим саму страницу, чтобы дерево было в центре экрана
      window.scrollTo({
        top: 200, // Примерное смещение до начала дерева
        behavior: 'smooth'
      });
    }
  }

  useEffect(() => {
    // Small delay to ensure data is loaded and motion values can be set
    const timer = setTimeout(() => {
      centerOnCurrent();
    }, 100);
    return () => clearTimeout(timer);
  }, [unlockedLevels, completedLevels]);

  // Calculate tree bounds based on linear path
  const totalHeight = puzzlesData.length > 0 ? puzzlesData[puzzlesData.length - 1].y + 500 : 3000;
  const CANVAS_WIDTH = 2000; // Focused path

  return (
    <div style={{ minHeight: '100vh', padding: '90px 24px 80px', maxWidth: '1400px', margin: '0 auto', position: 'relative' }}>
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808008_1px,transparent_1px),linear-gradient(to_bottom,#80808008_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontSize: '3.5rem', fontWeight: 900, letterSpacing: '-0.04em', color: 'white' }}
        >
          Дерево <span style={{ color: 'var(--accent)' }}>Навыков</span>
        </motion.h1>
      </div>

      {/* Interactive Skill Tree Container */}
      <div className="relative w-full h-[750px] bg-[#0a0a0f] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl group">

        {/* Controls Overlay */}
        <div className="absolute bottom-6 right-6 flex flex-col gap-2 z-50">
          <button onClick={() => handleZoom(0.1)} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-colors" title="Zoom In">
            <Plus size={18} />
          </button>
          <button onClick={() => handleZoom(-0.1)} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-colors" title="Zoom Out">
            <Minus size={18} />
          </button>
          <button onClick={centerOnCurrent} className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 hover:bg-indigo-500/30 transition-colors" title="Find Current">
            <Crosshair size={18} />
          </button>
          <button onClick={resetView} className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white hover:bg-white/10 transition-colors" title="Reset View">
            <RotateCcw size={18} />
          </button>
        </div>

        {/* Viewport Transform Layer */}
        <motion.div
          style={{ x, y, scale, width: '100%', height: '100%', position: 'absolute' }}
          drag
          dragMomentum={false}
          className="cursor-grab active:cursor-grabbing"
        >
          {/* SVG Connection Layer */}
          <svg className="absolute inset-0 pointer-events-none" style={{ width: `${CANVAS_WIDTH}px`, height: `${totalHeight}px` }}>
            {puzzlesData.map((node) => {
              if (!node.parentId) return null;
              const parent = puzzlesData.find(p => p.id === node.parentId);
              if (!parent) return null;

              // Map percentage X to absolute pixels for SVG
              const x1 = (parent.x / 100) * CANVAS_WIDTH;
              const y1 = parent.y;
              const x2 = (node.x / 100) * CANVAS_WIDTH;
              const y2 = node.y;

              return (
                <line
                  key={`line-${node.id}`}
                  x1={x1} y1={y1}
                  x2={x2} y2={y2}
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="2"
                  strokeDasharray="0"
                />
              )
            })}
          </svg>

          {/* Nodes Layer */}
          <div style={{ position: 'relative', width: `${CANVAS_WIDTH}px`, height: `${totalHeight}px` }}>
            {puzzlesData.map((node) => {
              const isUnlocked = node.id === 'node_0' || unlockedLevels.includes(node.id) || completedLevels.includes(node.id)
              const isCompleted = completedLevels.includes(node.id)
              const mainTheme = node.themes && node.themes[0] ? node.themes[0] : 'default';
              const label = isUnlocked ? getShortLabel(mainTheme) : '';

              return (
                <motion.div
                  key={node.id}
                  className="absolute"
                  style={{
                    top: node.y,
                    left: `${node.x}%`,
                    x: '-50%',
                    y: '-50%'
                  }}
                >
                  <div className="relative group">
                    <motion.div
                      whileHover={isUnlocked ? { scale: 1.1 } : {}}
                      whileTap={isUnlocked ? { scale: 0.95 } : {}}
                      onClick={() => isUnlocked && router.push(`/puzzles/${node.id}`)}
                      className={`w-11 h-11 rounded-full border flex items-center justify-center text-[14px] font-black transition-all duration-300
                        ${isCompleted ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-400' :
                          isUnlocked ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' :
                            'bg-gray-900/40 border-gray-800/50 text-gray-700 cursor-not-allowed opacity-50'
                        }`}
                    >
                      {isUnlocked ? label : <Lock size={14} />}
                    </motion.div>

                    {/* Tooltip */}
                    <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 px-3 py-1.5 bg-black/90 text-white text-[10px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 border border-white/10">
                      <p className="font-bold">{node.title}</p>
                      <p className="text-gray-400 text-[9px]">{mainTheme}</p>
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>

        {/* Instructions Overlay */}
        <div className="absolute top-6 left-6 text-[10px] font-medium text-gray-500 uppercase tracking-widest pointer-events-none bg-black/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/5">
          Drag to Pan • Scroll to Zoom
        </div>
      </div>
    </div>
  )
}
