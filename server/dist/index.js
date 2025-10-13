import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import http from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import authRouter from './routes/auth.js';
import { setIO } from './lib/io.js';
import meRouter from './routes/me.js';
import conversationsRouter from './routes/conversations.js';
import messagesRouter from './routes/messages.js';
const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/auth', authRouter);
app.use('/api', meRouter);
app.use('/api/conversations', conversationsRouter);
app.use('/api/messages', messagesRouter);
app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
});
const httpServer = http.createServer(app);
const io = new SocketIOServer(httpServer, {
    cors: { origin: '*' },
});
setIO(io);
io.use((socket, next) => {
    // simple token passthrough via query for MVP; prefer auth header in prod
    const token = socket.handshake.auth?.token ?? socket.handshake.query?.token;
    if (!token)
        return next();
    socket.data.token = token;
    next();
});
io.on('connection', (socket) => {
    socket.on('join', (conversationId) => {
        socket.join(conversationId);
    });
});
const port = process.env.PORT ? Number(process.env.PORT) : 4000;
httpServer.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`Server listening on http://localhost:${port}`);
});
