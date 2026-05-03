import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getSocket(): Socket {
  if (!socket) {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001', {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    })
  }
  return socket
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect()
    socket = null
  }
}

export type RoomPlayer = {
  userId: string
  username: string
  socketId: string
  rating?: number
  city?: string
}

export type RoomState = {
  white: RoomPlayer | null
  black: RoomPlayer | null
  pgn: string
  fen: string
  timeControl: number
}

export type GameStartPayload = {
  white: RoomPlayer
  black: RoomPlayer
  fen: string
  timeControl: number
}

export type MovePayload = {
  move: { from: string; to: string; promotion?: string }
  pgn: string
  fen: string
}

export type GameOverPayload = {
  result: 'white' | 'black' | 'draw'
  pgn: string
  reason?: string
}
