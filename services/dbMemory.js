// ─────────────────────────────────────────────
// In-Memory DB – für Entwicklung & Testing
// Alle Daten gehen beim Neustart verloren.
// ─────────────────────────────────────────────

const users = new Map();
const rooms = new Map();
const roomPlayers = new Map();
const messages = new Map();
const characters = new Map();

const dbMemory = {
  // ─── User ───
  async saveUser(user) { users.set(user.id, user); },
  async findUserByEmail(email) {
    return [...users.values()].find((u) => u.email === email) || null;
  },
  async getUser(id) { return users.get(id) || null; },

  // ─── Room ───
  async createRoom(room) {
    const full = { ...room, id: room.code, isActive: true, createdAt: Date.now() };
    rooms.set(full.id, full);
    roomPlayers.set(full.id, []);
    messages.set(full.id, []);
    return full;
  },
  async getRoom(id) { return rooms.get(id) || null; },
  async findRoomByCode(code) {
    return [...rooms.values()].find((r) => r.code === code) || null;
  },
  async getActiveRooms() {
    return [...rooms.values()].filter((r) => r.isActive);
  },

  // ─── Players ───
  async addPlayerToRoom(roomId, player) {
    const list = roomPlayers.get(roomId) || [];
    if (!list.find((p) => p.id === player.id)) list.push(player);
    roomPlayers.set(roomId, list);
  },
  async removePlayerFromRoom(roomId, userId) {
    const list = roomPlayers.get(roomId) || [];
    roomPlayers.set(roomId, list.filter((p) => p.id !== userId));
  },
  async getRoomPlayers(roomId) { return roomPlayers.get(roomId) || []; },

  // ─── Messages ───
  async saveMessage(roomId, msg) {
    const list = messages.get(roomId) || [];
    list.push(msg);
    messages.set(roomId, list);
  },

  // ─── Character ───
  async saveCharacter(character) {
    const key = `${character.userId}:${character.roomId}`;
    characters.set(key, character);
  },
  async getCharacter(userId, roomId) {
    return characters.get(`${userId}:${roomId}`) || null;
  },
  async updateCharacter(userId, roomId, data) {
    const key = `${userId}:${roomId}`;
    const existing = characters.get(key) || { userId, roomId };
    characters.set(key, { ...existing, ...data });
  },
};

export default dbMemory;
