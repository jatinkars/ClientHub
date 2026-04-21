import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './lib/env';
import { attachUser, requireUser } from './middleware/auth';
import workspacesRouter from './routes/workspaces';
import clientsRouter from './routes/clients';
import tasksRouter from './routes/tasks';
import filesRouter from './routes/files';
import billingRouter from './routes/billing';


const app = express();

app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'api', time: new Date().toISOString() });
});

app.use(attachUser);
app.use('/api/v1/workspaces', requireUser, workspacesRouter);
app.use('/api/v1/clients', requireUser, clientsRouter);
app.use('/api/v1/tasks', requireUser, tasksRouter);
app.use('/api/v1/files', requireUser, filesRouter);
app.use('/api/v1/billing', requireUser, billingRouter);

app.use((_req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

app.listen(env.PORT, () => {
  console.log(`API listening on http://localhost:${env.PORT}`);
});
