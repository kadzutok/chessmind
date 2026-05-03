'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ChevronLeft, ExternalLink, Award, Calendar, Trophy, User } from 'lucide-react'

import playersDataRaw from '../playersData.json'

const playersData: Record<string, any> = playersDataRaw

export default function PlayerPage() {
  const { id } = useParams()
  const router = useRouter()
  const [player, setPlayer] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    
    const rawId = id as string
    // Try multiple variations to find the player
    const variations = [
      decodeURIComponent(rawId),
      rawId,
      decodeURIComponent(rawId).replace(/ /g, '_'),
      decodeURIComponent(rawId).replace(/_/g, ' '),
    ]
    
    console.log("Searching for player variations:", variations)
    
    let foundData = null
    for (const v of variations) {
      // 1. Exact match
      if (playersData[v]) {
        foundData = playersData[v]
        break
      }
      // 2. Case-insensitive match
      const key = Object.keys(playersData).find(k => k.toLowerCase() === v.toLowerCase())
      if (key) {
        foundData = playersData[key]
        break
      }
    }

    if (foundData) {
      setPlayer(foundData)
    } else {
      console.error("Player not found in local DB. Available keys:", Object.keys(playersData))
    }
    setLoading(false)
  }, [id])

  if (loading) {
    return (
      <div style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <div className="w-12 h-12 border-4 border-white/10 border-t-white rounded-full animate-spin mb-6" />
        <p style={{ color: 'rgba(255,255,255,0.6)', fontWeight: 500, letterSpacing: '0.1em' }}>ЗАГРУЗКА ДАННЫХ...</p>
      </div>
    )
  }

  if (!player) {
    return (
      <div style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '20px' }}>
        <p style={{ color: 'white', fontSize: '24px', fontWeight: 'bold' }}>Игрок не найден в базе</p>
        <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '8px' }}>Мы работаем над расширением списка легенд.</p>
        <button onClick={() => router.push('/explore')} style={{ marginTop: '32px', padding: '12px 32px', backgroundColor: 'white', color: 'black', borderRadius: '9999px', fontWeight: 'bold', cursor: 'pointer' }}>Вернуться в Зал Славы</button>
      </div>
    )
  }

  return (
    <div style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', color: 'white', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      
      {/* Top Navigation Bar */}
      <div style={{ padding: '30px 40px', display: 'flex', alignItems: 'center', gap: '30px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <button 
          onClick={() => router.push('/explore')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            backgroundColor: 'rgba(255,255,255,0.05)',
            borderRadius: '100px',
            color: 'white',
            fontWeight: 'bold',
            border: '1px solid rgba(255,255,255,0.1)',
            cursor: 'pointer'
          }}
        >
          <ChevronLeft className="w-5 h-5" />
          НАЗАД
        </button>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', letterSpacing: '-0.02em' }}>{player.title}</h1>
      </div>

      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '60px 40px' }}>
        
        {/* Header Section with Cubic Image on the Right */}
        <div style={{ display: 'flex', gap: '80px', marginBottom: '80px', alignItems: 'flex-start' }}>
          
          <div style={{ flex: 1 }}>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <span style={{ color: '#fbbf24', fontWeight: 'bold', letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '14px' }}>Гроссмейстер</span>
              <h2 style={{ fontSize: '64px', fontWeight: 'bold', margin: '10px 0', lineHeight: 1.1 }}>{player.title}</h2>
              <p style={{ fontSize: '22px', color: 'rgba(255,255,255,0.5)', maxWidth: '700px', lineHeight: 1.6 }}>{player.description}</p>
              
              <div style={{ display: 'flex', gap: '40px', marginTop: '40px' }}>
                <div>
                  <p style={{ margin: 0, fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Карьера</p>
                  <p style={{ margin: '5px 0 0 0', fontSize: '18px', fontWeight: 500 }}>Чемпион мира</p>
                </div>
                <div>
                  <p style={{ margin: 0, fontSize: '12px', color: '#6b7280', textTransform: 'uppercase' }}>Мировой рейтинг</p>
                  <p style={{ margin: '5px 0 0 0', fontSize: '18px', fontWeight: 500 }}>Топ-10 Истории</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Cubic Image */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ width: '400px', height: '400px', borderRadius: '32px', overflow: 'hidden', flexShrink: 0, border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 30px 60px rgba(0,0,0,0.5)' }}
          >
            <img 
              src={player.imageUrl} 
              alt={player.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </motion.div>
        </div>

        {/* Full Biography Sections */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '80px' }}>
          
          <div className="wiki-content" style={{ fontSize: '18px', lineHeight: 1.8, color: '#d1d5db' }}>
            <p style={{ fontSize: '20px', marginBottom: '40px', fontWeight: 300 }}>{player.extract}</p>

            {(player.sections || []).map((section: any, idx: number) => (
              <div key={idx} style={{ marginBottom: '40px' }}>
                {section.title && (
                  <h3 style={{ fontSize: '28px', color: 'white', marginBottom: '20px', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '10px' }}>
                    {section.title}
                  </h3>
                )}
                <div 
                  dangerouslySetInnerHTML={{ __html: section.text }} 
                  style={{ textAlign: 'justify' }} 
                  className="prose prose-invert max-w-none"
                />
              </div>
            ))}
          </div>

          {/* Sidebar Stats */}
          <div style={{ position: 'sticky', top: '40px' }}>
            <div style={{ backgroundColor: '#141414', padding: '32px', borderRadius: '32px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <h4 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '30px', color: 'white' }}>ИНФОРМАЦИЯ</h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <Award className="w-6 h-6 text-yellow-500" />
                  <div>
                    <span style={{ display: 'block', fontSize: '12px', color: '#6b7280' }}>ТИТУЛ</span>
                    <span style={{ fontSize: '16px', fontWeight: 500 }}>Гроссмейстер ФИДЕ</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <Calendar className="w-6 h-6 text-blue-500" />
                  <div>
                    <span style={{ display: 'block', fontSize: '12px', color: '#6b7280' }}>ПЕРИОД</span>
                    <span style={{ fontSize: '16px', fontWeight: 500 }}>Активная карьера</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <Trophy className="w-6 h-6 text-orange-500" />
                  <div>
                    <span style={{ display: 'block', fontSize: '12px', color: '#6b7280' }}>ДОСТИЖЕНИЕ</span>
                    <span style={{ fontSize: '16px', fontWeight: 500 }}>Чемпион Мира</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}
