/**
 * CLAVEX — Rutas de Productos
 * ============================
 * Define los endpoints REST para el recurso "Producto".
 *
 * Base path: /api/productos  (definido en server.js)
 *
 * GET    /api/productos          → Listar todos (con filtros opcionales)
 * GET    /api/productos/:id      → Obtener uno por ID
 * POST   /api/productos          → Crear nuevo producto
 * PUT    /api/productos/:id      → Actualizar producto
 * DELETE /api/productos/:id      → Eliminar (soft delete)
 */

const { Router } = require('express');
const {
  getAll,
  getById,
  create,
  update,
  remove,
} = require('../controllers/productos.controller');

const router = Router();

// ─── Middleware de autenticación (descomenta cuando implementes JWT) ───
// const { verificarToken, esAdmin } = require('../middlewares/auth');

/* ── Rutas públicas ── */
router.get('/',    getAll);
router.get('/:id', getById);

/* ── Rutas protegidas (agregar middleware cuando esté listo el auth) ── */
// router.post('/',    verificarToken, esAdmin, create);
// router.put('/:id',  verificarToken, esAdmin, update);
// router.delete('/:id', verificarToken, esAdmin, remove);

/* ── Rutas temporales sin auth (para desarrollo) ── */
router.post('/',      create);
router.put('/:id',    update);
router.delete('/:id', remove);

module.exports = router;
