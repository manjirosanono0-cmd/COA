import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync } from 'fs';
import cors from 'cors';
import passport from 'passport';
import { setupSocketHandlers } from './socket/handler.js';
import { authRouter } from './middleware/auth.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || '*',
    methods: ['GET', 'POST'],
  },
  connectionStateRecovery: { maxDisconnectionDuration: 2 * 60 * 1000 },
});

app.use(cors());
app.use(express.json());
app.use(passport.initialize());

app.use('/api/auth', authRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

setupSocketHandlers(io);

const clientDist = join(__dirname, 'client', 'dist');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(join(clientDist, 'index.html'));
  });
  console.log('[server] Frontend wird aus client/dist ausgeliefert');
}

const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`[server] TTRPG-Server läuft auf Port ${PORT}`);
  console.log(`[server] DB-Modus: ${process.env.DB_TYPE || 'memory'}`);
});
