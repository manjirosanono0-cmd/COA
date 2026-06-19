import { Router } from 'express';
import jwt from 'jsonwebtoken';
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { authService } from '../services/authService.js';

export const authRouter = Router();

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const CLIENT_URL = process.env.CLIENT_URL || '';

function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

// ─── Google OAuth ───
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: '/api/auth/google/callback',
  }, async (_accessToken, _refreshToken, profile, done) => {
    try {
      let user = await authService.getUserByEmail(profile.emails?.[0]?.value);
      if (!user) {
        user = await authService.register(
          profile.emails[0].value,
          `google_${profile.id}`,
          profile.displayName
        );
      }
      done(null, user);
    } catch (err) {
      done(err, null);
    }
  }));

  authRouter.get('/google', passport.authenticate('google', {
    scope: ['profile', 'email'],
    session: false,
  }));

  authRouter.get('/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: `${CLIENT_URL}/login` }),
    (req, res) => {
      const token = signToken(req.user);
      const userJson = encodeURIComponent(JSON.stringify(req.user));
      res.redirect(`${CLIENT_URL}/login?token=${token}&user=${userJson}`);
    }
  );
}

// ─── Email/Password Auth ───
authRouter.post('/register', async (req, res) => {
  try {
    const { email, password, displayName } = req.body;
    if (!email || !password || !displayName) {
      return res.status(400).json({ error: 'Email, Passwort und Display-Name sind erforderlich' });
    }
    const user = await authService.register(email, password, displayName);
    const token = signToken(user);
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
    const token = signToken(user);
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
