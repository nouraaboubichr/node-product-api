import express from 'express';
import dotenv from 'dotenv';
import fs from 'node:fs';
import swaggerUi from 'swagger-ui-express';
import { errorHandler } from './middlewares/error.middleware.js';
import productRoutes from './routes/product.routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const swaggerFile = new URL('./docs/swagger-output.json', import.meta.url);

// Génération automatique de la documentation Swagger
await import('../swagger.js');

const swaggerDocument = JSON.parse(fs.readFileSync(swaggerFile, 'utf8'));

// Middleware pour parser le JSON
app.use(express.json());

// Journalisation de chaque requête dans le terminal
app.use((req, res, next) => {
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode}`);
  });
  next();
});

// Route de test basique (masquée dans Swagger)
app.get('/', (req, res) => {
  // #swagger.ignore = true
  res.json({ message: 'Bienvenue sur l\'API REST Product - LAB 5' });
});

// Routes des produits
app.use('/api/products', productRoutes);

// Documentation OpenAPI au format JSON (masquée dans Swagger)
app.get('/api-docs.json', (req, res) => {
  // #swagger.ignore = true
  res.json(swaggerDocument);
});

// Interface Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Route inconnue (404)
app.use((req, res) => {
  res.status(404).json({ success: false, error: { message: 'Route non trouvée' } });
});

// Gestion centralisée des erreurs (en dernier)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});