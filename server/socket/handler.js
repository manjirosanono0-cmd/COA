import { v4 as uuidv4 } from 'uuid';
import { authenticateSocket } from '../middleware/auth.js';
import { db } from '../services/dbService.js';

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export function setupSocketHandlers(io) {
  io.use(authenticateSocket);

  io.on('connection', (socket) => {
    console.log(`[socket] Verbunden: ${socket.userId} (${socket.userEmail})`);

    socket.on('rooms:list', async (callback) => {
      const rooms = await db.getActiveRooms();
      callback(rooms);
    });

    socket.on('rooms:create', async ({ name }, callback) => {
      try {
        const code = generateRoomCode();
        const room = await db.createRoom({ name, code, gmId: socket.userId });
        callback(null, room);
      } catch (err) {
        callback(err.message);
      }
    });

    socket.on('rooms:join', async ({ code }, callback) => {
      try {
        const room = await db.findRoomByCode(code);
        if (!room) return callback('RAUM_NICHT_GEFUNDEN');
        if (!room.isActive) return callback('RAUM_GESCHLOSSEN');
        callback(null, room);
      } catch (err) {
        callback(err.message);
      }
    });

    socket.on('room:join', async ({ roomId, role }, callback) => {
      try {
        const room = await db.getRoom(roomId);
        if (!room) return callback('RAUM_NICHT_GEFUNDEN');

        socket.join(roomId);
        socket.roomId = roomId;
        socket.roomRole = role;

        const user = await db.getUser(socket.userId);
        await db.addPlayerToRoom(roomId, { id: socket.userId, displayName: user.displayName, role });

        const players = await db.getRoomPlayers(roomId);
        io.to(roomId).emit('room:players', players);
        io.to(roomId).emit('chat:message', {
          id: uuidv4(),
          type: 'system',
          username: 'System',
          text: `${user.displayName} ist dem Raum beigetreten als ${role === 'gm' ? 'Spielleiter' : 'Spieler'}`,
          timestamp: Date.now(),
        });

        callback(null, { room, players });
      } catch (err) {
        callback(err.message);
      }
    });

    socket.on('rooms:leave', async ({ roomId }) => {
      socket.leave(roomId);
      if (socket.roomId === roomId) {
        await db.removePlayerFromRoom(roomId, socket.userId);
        const players = await db.getRoomPlayers(roomId);
        io.to(roomId).emit('room:players', players);
        const user = await db.getUser(socket.userId);
        io.to(roomId).emit('chat:message', {
          id: uuidv4(),
          type: 'system',
          username: 'System',
          text: `${user.displayName} hat den Raum verlassen`,
          timestamp: Date.now(),
        });
      }
    });

    socket.on('disconnect', async () => {
      console.log(`[socket] Getrennt: ${socket.userId}`);
      if (socket.roomId) {
        await db.removePlayerFromRoom(socket.roomId, socket.userId);
        const players = await db.getRoomPlayers(socket.roomId);
        io.to(socket.roomId).emit('room:players', players);
      }
    });

    // ───── Chat ─────
    socket.on('chat:send', async ({ roomId, text }) => {
      const user = await db.getUser(socket.userId);
      const message = {
        id: uuidv4(),
        type: 'chat',
        userId: socket.userId,
        username: user.displayName,
        text,
        timestamp: Date.now(),
      };
      io.to(roomId).emit('chat:message', message);
      await db.saveMessage(roomId, message);
    });

    // ───── Dice ─────
    socket.on('dice:roll', async ({ roomId, formula, result, total }) => {
      const user = await db.getUser(socket.userId);
      const message = {
        id: uuidv4(),
        type: 'dice',
        userId: socket.userId,
        username: user.displayName,
        text: `🎲 **${formula}** = **${total}**`,
        formula,
        result,
        total,
        timestamp: Date.now(),
      };
      io.to(roomId).emit('chat:message', message);
      await db.saveMessage(roomId, message);
    });

    // ───── WebRTC Signaling ─────
    socket.on('signal:offer', ({ to, offer }) => {
      io.to(to).emit('signal:offer', { from: socket.id, offer });
    });

    socket.on('signal:answer', ({ to, answer }) => {
      io.to(to).emit('signal:answer', { from: socket.id, answer });
    });

    socket.on('signal:ice-candidate', ({ to, candidate }) => {
      io.to(to).emit('signal:ice-candidate', { from: socket.id, candidate });
    });

    socket.on('voice:join', ({ roomId }) => {
      socket.to(roomId).emit('voice:peer-joined', { peerId: socket.id });
    });

    socket.on('voice:leave', ({ roomId }) => {
      socket.to(roomId).emit('voice:peer-left', { peerId: socket.id });
    });

    // ───── Character ─────
    socket.on('character:update', async ({ roomId, character }) => {
      await db.updateCharacter(socket.userId, roomId, character);
      io.to(roomId).emit('character:updated', {
        userId: socket.userId,
        character,
      });
    });

    socket.on('character:get', async ({ roomId }, callback) => {
      const character = await db.getCharacter(socket.userId, roomId);
      callback(character);
    });
  });
}
