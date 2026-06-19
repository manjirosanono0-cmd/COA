import bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { db } from './dbService.js';

const SALT_ROUNDS = 12;

// ─────────────────────────────────────────────
// Auth Service – Abstrahierte Auth-Logik
// Kann gegen Supabase, Firebase oder In-Memory arbeiten.
// Die db-Schnittstelle bleibt immer gleich.
// ─────────────────────────────────────────────

export const authService = {
  async register(email, password, displayName) {
    const existing = await db.findUserByEmail(email);
    if (existing) throw new Error('EMAIL_EXISTS');

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = {
      id: uuidv4(),
      email,
      displayName,
      passwordHash: hashedPassword,
      createdAt: Date.now(),
    };

    await db.saveUser(user);
    const { passwordHash, ...safe } = user;
    return safe;
  },

  async login(email, password) {
    const user = await db.findUserByEmail(email);
    if (!user) throw new Error('INVALID_CREDENTIALS');

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) throw new Error('INVALID_CREDENTIALS');

    const { passwordHash, ...safe } = user;
    return safe;
  },

  async getUser(id) {
    const user = await db.getUser(id);
    if (!user) return null;
    const { passwordHash, ...safe } = user;
    return safe;
  },

  async getUserByEmail(email) {
    const user = await db.findUserByEmail(email);
    if (!user) return null;
    const { passwordHash, ...safe } = user;
    return safe;
  },
};
