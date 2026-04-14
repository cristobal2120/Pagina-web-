/**
 * CLAVEX — Controlador de Productos
 * ===================================
 * Lógica de negocio para cada endpoint.
 * El controlador NO sabe nada de Express (req/res lo pasa el router).
 *
 * Métodos:
 *   getAll      → GET  /api/productos
 *   getById     → GET  /api/productos/:id
 *   create      → POST /api/productos
 *   update      → PUT  /api/productos/:id
 *   remove      → DELETE /api/productos/:id
 */

const Producto = require('../models/producto.model');

/* ─────────────────────────────────────────
   GET ALL PRODUCTOS
   Soporta query params:
     ?categoria=herramientas
     ?buscar=taladro
     ?disponible=true
     ?pagina=1&limite=12
───────────────────────────────────────── */
const getAll = async (req, res, next) => {
  try {
    const { categoria, buscar, disponible, pagina = 1, limite = 20, destacados } = req.query;

    // Construir filtro dinámico
    const filtro = {};

    if (categoria)  filtro.categoria  = categoria.toLowerCase();
    if (disponible !== undefined) filtro.disponible = disponible === 'true';
    if (destacados)  filtro.destacado = true;

    // Búsqueda por texto (requiere índice text en el modelo)
    if (buscar) {
      filtro.$text = { $search: buscar };
    }

    const skip  = (parseInt(pagina) - 1) * parseInt(limite);
    const total = await Producto.countDocuments(filtro);

    const productos = await Producto
      .find(filtro)
      .sort({ destacado: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limite));

    res.json({
      ok: true,
      total,
      pagina:   parseInt(pagina),
      limite:   parseInt(limite),
      paginas:  Math.ceil(total / parseInt(limite)),
      productos,
    });
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────
   GET PRODUCTO BY ID
───────────────────────────────────────── */
const getById = async (req, res, next) => {
  try {
    const producto = await Producto.findById(req.params.id);

    if (!producto) {
      return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado' });
    }

    res.json({ ok: true, producto });
  } catch (error) {
    next(error);
  }
};

/* ─────────────────────────────────────────
   CREATE PRODUCTO
   Body esperado:
   {
     "nombre":      "Taladro Industrial",
     "descripcion": "Alta potencia para trabajos exigentes",
     "precio":       250000,
     "imagen":      "/images/taladro.png",
     "categoria":   "herramientas"
   }
───────────────────────────────────────── */
const create = async (req, res, next) => {
  try {
    const { nombre, descripcion, precio, imagen, categoria, stock, destacado } = req.body;

    const producto = new Producto({
      nombre, descripcion, precio, imagen, categoria, stock, destacado,
    });

    await producto.save();

    res.status(201).json({
      ok:       true,
      mensaje:  'Producto creado correctamente',
      producto,
    });
  } catch (error) {
    // Errores de validación de Mongoose
    if (error.name === 'ValidationError') {
      const errores = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ ok: false, errores });
    }
    next(error);
  }
};

/* ─────────────────────────────────────────
   UPDATE PRODUCTO
   Solo actualiza los campos enviados en el body
───────────────────────────────────────── */
const update = async (req, res, next) => {
  try {
    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!producto) {
      return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado' });
    }

    res.json({
      ok:      true,
      mensaje: 'Producto actualizado correctamente',
      producto,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errores = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ ok: false, errores });
    }
    next(error);
  }
};

/* ─────────────────────────────────────────
   DELETE PRODUCTO
   Soft delete: cambia disponible a false
   Para hard delete: usar findByIdAndDelete
───────────────────────────────────────── */
const remove = async (req, res, next) => {
  try {
    // OPCIÓN A — Soft delete (recomendado):
    const producto = await Producto.findByIdAndUpdate(
      req.params.id,
      { disponible: false },
      { new: true }
    );

    // OPCIÓN B — Hard delete (descomentar si lo prefieres):
    // const producto = await Producto.findByIdAndDelete(req.params.id);

    if (!producto) {
      return res.status(404).json({ ok: false, mensaje: 'Producto no encontrado' });
    }

    res.json({ ok: true, mensaje: 'Producto eliminado correctamente' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAll, getById, create, update, remove };
