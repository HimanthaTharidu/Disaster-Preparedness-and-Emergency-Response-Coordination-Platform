
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import healthRoute from './routes/health.route.js';
import authRoute from './routes/auth.route.js';
import incidentsRoute from './routes/incidents.route.js';
import sheltersRoute from './routes/shelters.route.js';
import resourcesRoute from './routes/resources.route.js';
import depotsRoute from './routes/depots.route.js';
import inventoryRoute from './routes/inventory.route.js';
import resourceRequestsRoute from './routes/resource-requests.route.js';
import stockMovementsRoute from './routes/stock-movements.route.js';
import taskRoute from './routes/task.route.js'
import areaRoute from './routes/areas.route.js';
import teamsRoute from './routes/teams.route.js';
import skillsRoute from './routes/skills.route.js';
import VolunteersRoute from './routes/volunteers.route.js';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import swaggerUi from 'swagger-ui-express';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import noticesRoute from './routes/notices.route.js';
const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true
}));

app.use(cookieParser());
app.use(express.json());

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

app.use('/resources', resourcesRoute);
app.use('/depots', depotsRoute);
app.use('/inventory', inventoryRoute);
app.use('/resource-requests', resourceRequestsRoute);
app.use('/stock-movements', stockMovementsRoute);
app.use('/notices', noticesRoute);
app.use('/tasks', taskRoute);
app.use('/areas', areaRoute);
app.use('/teams', teamsRoute);
app.use('/skills', skillsRoute);
app.use('/volunteers', VolunteersRoute)
app.use(notFound);
app.use(errorHandler);

export default app;
