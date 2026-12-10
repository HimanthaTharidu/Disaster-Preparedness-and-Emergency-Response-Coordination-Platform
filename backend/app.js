import express from 'express';
import cors from 'cors';
import healthRoute from './routes/health.route.js';
import authRoute from './routes/auth.route.js';
import incidentsRoute from './routes/incidents.route.js';
import sheltersRoute from './routes/shelters.route.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import swaggerUi from 'swagger-ui-express';
import { parse } from 'yaml';
import { readFileSync } from 'node:fs';
import areasRoute from './routes/areas.route.js';
import skillsRoute from './routes/skills.route.js';
import volunteersRoute from './routes/volunteers.route.js';
import teamsRoute from './routes/teams.route.js';
import taskRoute from './routes/task.route.js';

const app = express();
app.use(express.json());

app.use('/tasks', taskRoute);
app.use(cors({ origin: process.env.CORS_ORIGIN, credentials: true }));


const openApiDocument = parse(
  readFileSync(new URL('./docs/openapi.yaml', import.meta.url), 'utf8')
);

app.get('/api-docs-json', (req, res) => {
  res.json(openApiDocument);
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.use('/health', healthRoute);
app.use('/auth', authRoute);
app.use('/incidents', incidentsRoute);
app.use('/shelters', sheltersRoute);


app.use('/areas', areasRoute);
app.use('/skills', skillsRoute);
app.use('/volunteers', volunteersRoute);
app.use('/teams', teamsRoute);

app.use(notFound);
app.use(errorHandler);

export default app;
