import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { authService } from '../services/authService.js';

export const authRouter = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

authRouter.post('/register', async (req, res) => {
  try {
    const { email, password, displayName } = req.body;
    if (!email || !password || !displayName) {
      return res.status(400).json({ error: 'Email, Passwort und Display-Name sind erforderlich' });
    }
    const user = await authService.register(email, password, displayName);
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.status(201).json({ user, token });
  } catch (err) {
    if (err.message === 'EMAIL_EXISTS') return res.status(409).json({ error: 'Email bereits vergeben' });
    res.status(500).json({ error: err.message });
  }
});

authRouter.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email und Passwort sind erforderlich' });
    }
    const user = await authService.login(email, password);
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ user, token });
  } catch (err) {
    if (err.message === 'INVALID_CREDENTIALS') return res.status(401).json({ error: 'Ungültige Anmeldedaten' });
    res.status(500).json({ error: err.message });
  }
});

authRouter.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) return res.status(401).json({ error: 'Kein Token' });
    const payload = jwt.verify(authHeader.split(' ')[1], JWT_SECRET);
    const user = await authService.getUser(payload.id);
    if (!user) return res.status(404).json({ error: 'Benutzer nicht gefunden' });
    res.json({ user });
  } catch {
    res.status(401).json({ error: 'Ungültiges Token' });
  }
});

export function authenticateSocket(socket, next) {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error('Kein Token'));
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    socket.userId = payload.id;
    socket.userEmail = payload.email;
    next();
  } catch {
    next(new Error('Ungültiges Token'));
  }
}
