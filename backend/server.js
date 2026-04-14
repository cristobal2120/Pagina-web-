/**
 * CLAVEX COLOMBIA SAS — Backend Server
 * =====================================
 * Servidor principal Express
 * Puerto: 3000 (configurable via .env → PORT)
 *
 * Para iniciar: node server.js
 *              o con nodemon: npx nodemon server.js
 */

require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const morgan     = require('morgan');
const path       = require('path');

// Rutas
const productosRoutes = require('./routes/productos.routes');

const app  = express();
const PORT = process.env.PORT || 3000;

/* ─────────────────────────────────────────
   MIDDLEWARES GLOBALES
───────────────────────────────────────── */
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',   // Cambia '*' por tu dominio en producción
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());                     // Parsear JSON en body
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));                       // Logging de requests

// Servir imágenes estáticas (si las guardas en backend)
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));

/* ─────────────────────────────────────────
   RUTAS API
───────────────────────────────────────── */
app.use('/api/productos', productosRoutes);

/* ─────────────────────────────────────────
   HEALTH CHECK
───────────────────────────────────────── */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), empresa: 'CLAVEX COLOMBIA SAS' });
});

/* ─────────────────────────────────────────
   404 HANDLER
───────────────────────────────────────── */
app.use((req, res) => {
  res.status(404).json({ ok: false, mensaje: 'Endpoint no encontrado' });
});

/* ─────────────────────────────────────────
   ERROR HANDLER GLOBAL
───────────────────────────────────────── */
app.use((err, req, res, _next) => {
  console.error('[ERROR]', err.message);
  res.status(err.status || 500).json({
    ok:      false,
    mensaje: err.message || 'Error interno del servidor',
  });
});

/* ─────────────────────────────────────────
   INICIAR SERVIDOR
───────────────────────────────────────── */
app.listen(PORT, () => {
  console.log(`\n🔧 CLAVEX Backend corriendo en http://localhost:${PORT}`);
  console.log(`📦 Endpoints disponibles:`);
  console.log(`   GET    /api/productos`);
  console.log(`   GET    /api/productos/:id`);
  console.log(`   POST   /api/productos`);
  console.log(`   PUT    /api/productos/:id`);
  console.log(`   DELETE /api/productos/:id\n`);
});

module.exports = app;
