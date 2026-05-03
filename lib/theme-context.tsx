'use client'
import React, { createContext, useContext, useEffect, useState } from 'react'

export type BoardTheme = 'classic' | 'green' | 'blue' | 'monochrome' | 'wood'
export const ALL_PIECE_THEMES = [
  'classic', 'alpha', 'neo', 'neo_wood', 'chessmind', '3d_chesskid', '3d_plastic', 
  '3d_staunton', '3d_wood', '8_bit', 'bases', 'blindfold', 'book', 'bubblegum', 
  'cases', 'club', 'condal', 'dash', 'game_room', 'glass', 'gothic', 'graffiti', 
  'icy_sea', 'light', 'lolz', 'marble', 'maya', 'metal', 'modern', 'nature', 
  'neon', 'newspaper', 'ocean', 'sky', 'space', 'tigers', 
  'tournament', 'vintage', 'wood'
] as const

export type PieceTheme = typeof ALL_PIECE_THEMES[number]

type ThemeContextType = {
  boardTheme: BoardTheme
  pieceTheme: PieceTheme
  setBoardTheme: (theme: BoardTheme) => void
  setPieceTheme: (theme: PieceTheme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [boardTheme, setBoardTheme] = useState<BoardTheme>('classic')
  const [pieceTheme, setPieceTheme] = useState<PieceTheme>('classic')

  useEffect(() => {
    const savedBoard = localStorage.getItem('boardTheme') as BoardTheme
    const savedPieces = localStorage.getItem('pieceTheme') as string
    if (savedBoard) setBoardTheme(savedBoard)
    if (savedPieces) {
      if (!ALL_PIECE_THEMES.includes(savedPieces as any)) {
        setPieceTheme('classic')
      } else {
        setPieceTheme(savedPieces as PieceTheme)
      }
    }
  }, [])

  const updateBoardTheme = (theme: BoardTheme) => {
    setBoardTheme(theme)
    localStorage.setItem('boardTheme', theme)
  }

  const updatePieceTheme = (theme: PieceTheme) => {
    setPieceTheme(theme)
    localStorage.setItem('pieceTheme', theme)
  }

  return (
    <ThemeContext.Provider value={{ 
      boardTheme, 
      pieceTheme, 
      setBoardTheme: updateBoardTheme, 
      setPieceTheme: updatePieceTheme 
    }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useGameTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useGameTheme must be used within a ThemeProvider')
  }
  return context
}

export function getCustomPieces(theme: PieceTheme) {
  if (theme === 'classic') return undefined // Default
  
  const pieces = ['wP', 'wN', 'wB', 'wR', 'wQ', 'wK', 'bP', 'bN', 'bB', 'bR', 'bQ', 'bK']
  const obj: any = {}
  
  // All these themes are stored in /pieces/[theme]/[piece].png
  if (ALL_PIECE_THEMES.includes(theme)) {
    pieces.forEach(p => {
      obj[p] = ({ squareWidth }: { squareWidth: number }) => (
        <img
          src={`/pieces/${theme}/${p}.png`}
          alt={p}
          style={{ width: squareWidth, height: squareWidth }}
        />
      )
    })
    return obj
  }
  
  return undefined
}

export const BOARD_COLORS = {
  classic: { light: '#f0d9b5', dark: '#b58863' },
  green: { light: '#eeeed2', dark: '#769656' },
  blue: { light: '#dee3e6', dark: '#8ca2ad' },
  monochrome: { light: '#ffffff', dark: '#333333' },
  wood: { light: '#decba4', dark: '#8c5d3f' },
}
