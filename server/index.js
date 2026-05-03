const express = require('express')
const { createServer } = require('http')
const { Server } = require('socket.io')

const app = express()
const httpServer = createServer(app)

// Allow all origins in dev; restrict to FRONTEND_URL in prod
const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL, 'http://localhost:3000']
  : '*'

const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
  },
})

const rooms = new Map()
const matchmakingQueue = [] // [{socketId, userId, username, rating, city, timeControl}]

function generateRoomId() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}

function tryMatchmaking(io) {
  while (matchmakingQueue.length >= 2) {
    const player1 = matchmakingQueue.shift()
    const player2 = matchmakingQueue.shift()

    const roomId = generateRoomId()
    rooms.set(roomId, {
      white: { ...player1 },
      black: { ...player2 },
      pgn: '',
      fen: 'start',
      timeControl: player1.timeControl || 300,
      moves: [],
    })

    // Notify both players which room they're in
    io.to(player1.socketId).emit('match_found', { roomId })
    io.to(player2.socketId).emit('match_found', { roomId })
    console.log(`Matched ${player1.username} vs ${player2.username} in room ${roomId}`)
  }
}

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)

  socket.on('create_room', ({ userId, username, rating, city, timeControl }) => {
    const roomId = generateRoomId()
    rooms.set(roomId, {
      white: { userId, username, rating, city, socketId: socket.id },
      black: null,
      pgn: '',
      fen: 'start',
      timeControl: timeControl || 300,
      moves: [],
    })
    socket.join(roomId)
    socket.emit('room_created', { roomId })
    console.log(`Room ${roomId} created by ${username}`)
  })

  socket.on('join_room', ({ roomId, userId, username, rating, city }) => {
    const room = rooms.get(roomId)
    if (!room) return socket.emit('error', { message: 'Комната не найдена' })
    if (room.black) return socket.emit('error', { message: 'Комната заполнена' })
    if (room.white.userId === userId) return socket.emit('error', { message: 'Нельзя играть против себя' })

    room.black = { userId, username, rating, city, socketId: socket.id }
    socket.join(roomId)

    io.to(roomId).emit('game_start', {
      white: room.white,
      black: room.black,
      fen: room.fen,
      timeControl: room.timeControl,
    })
    console.log(`${username} joined room ${roomId}`)
  })

  socket.on('join_matchmaking', ({ userId, username, rating, city, timeControl }) => {
    const idx = matchmakingQueue.findIndex(p => p.socketId === socket.id)
    if (idx !== -1) matchmakingQueue.splice(idx, 1)
    matchmakingQueue.push({ socketId: socket.id, userId, username, rating, city, timeControl })
    socket.emit('matchmaking_joined', { position: matchmakingQueue.length })
    console.log(`${username} joined matchmaking (${matchmakingQueue.length} waiting)`)
    tryMatchmaking(io)
  })

  socket.on('leave_matchmaking', () => {
    const idx = matchmakingQueue.findIndex(p => p.socketId === socket.id)
    if (idx !== -1) matchmakingQueue.splice(idx, 1)
    socket.emit('matchmaking_left')
  })

  socket.on('move', ({ roomId, move, pgn, fen }) => {
    const room = rooms.get(roomId)
    if (!room) return

    room.pgn = pgn
    room.fen = fen
    room.moves.push(move)

    socket.to(roomId).emit('opponent_move', { move, pgn, fen })
  })

  socket.on('offer_draw', ({ roomId }) => {
    socket.to(roomId).emit('draw_offered')
  })

  socket.on('accept_draw', ({ roomId }) => {
    const room = rooms.get(roomId)
    if (!room) return
    io.to(roomId).emit('game_ended', { result: 'draw', pgn: room.pgn, reason: 'agreement' })
    rooms.delete(roomId)
  })

  socket.on('resign', ({ roomId, userId }) => {
    const room = rooms.get(roomId)
    if (!room) return

    const winner = room.white.userId === userId ? 'black' : 'white'
    io.to(roomId).emit('game_ended', { result: winner, pgn: room.pgn, reason: 'resignation' })
    rooms.delete(roomId)
  })

  socket.on('game_over', ({ roomId, result, pgn }) => {
    const room = rooms.get(roomId)
    if (!room) return
    io.to(roomId).emit('game_ended', { result, pgn })
    rooms.delete(roomId)
  })

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
    // Find rooms where this socket was a player
    for (const [roomId, room] of rooms.entries()) {
      const isWhite = room.white?.socketId === socket.id
      const isBlack = room.black?.socketId === socket.id

      if (isWhite || isBlack) {
        if (room.white && room.black) {
          const winner = isWhite ? 'black' : 'white'
          io.to(roomId).emit('game_ended', {
            result: winner,
            pgn: room.pgn,
            reason: 'disconnect',
          })
        }
        rooms.delete(roomId)
        break
      }
    }
  })

  // Ping to keep connection alive
  socket.on('ping', () => socket.emit('pong'))
})

app.get('/health', (req, res) => {
  res.json({ status: 'ok', rooms: rooms.size })
})

const PORT = process.env.PORT || 3001
httpServer.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`)
})
