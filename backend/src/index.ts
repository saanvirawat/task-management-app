import compression from 'compression';
import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { authRouter } from './routes/auth.js';
import { dashboardRouter } from './routes/dashboard.js';
import { notificationRouter } from './routes/notifications.js';
import { profileRouter } from './routes/profile.js';
import { taskRouter } from './routes/tasks.js';
import { userRouter } from './routes/users.js';
import { errorHandler, notFound } from './middleware/error.js';
import { configureSockets } from './socket.js';
import { setSocketServer } from './utils/realtime.js';

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: env.CLIENT_URL, credentials: true } });

setSocketServer(io);
configureSockets(io);

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 500 }));

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRouter);
app.use('/api/tasks', taskRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/users', userRouter);
app.use('/api/notifications', notificationRouter);
app.use('/api/profile', profileRouter);
app.use(notFound);
app.use(errorHandler);

await connectDatabase();
server.listen(env.PORT, () => console.log(`API listening on http://localhost:${env.PORT}`));
