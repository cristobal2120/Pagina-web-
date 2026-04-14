/**
 * CLAVEX — Modelo de Producto
 * ============================
 * Esquema Mongoose para la colección "productos".
 *
 * Campos:
 *   nombre      → Nombre del producto
 *   descripcion → Descripción corta (máx 300 chars)
 *   precio      → Precio en COP (número entero)
 *   imagen      → URL o ruta de imagen
 *   categoria   → Una de las categorías predefinidas
 *   disponible  → Si está activo/visible en la tienda
 *   stock       → Cantidad disponible (opcional)
 *   createdAt   → Fecha de creación (auto)
 *   updatedAt   → Fecha de última edición (auto)
 */

const mongoose = require('mongoose');

const CATEGORIAS = [
  'herramientas',
  'electricidad',
  'fijacion',
  'plomeria',
  'pintura',
  'construccion',
  'seguridad',
  'otros',
];

const productoSchema = new mongoose.Schema(
  {
    nombre: {
      type:     String,
      required: [true, 'El nombre es obligatorio'],
      trim:     true,
      maxlength: [120, 'El nombre no puede superar 120 caracteres'],
    },
    descripcion: {
      type:     String,
      required: [true, 'La descripción es obligatoria'],
      trim:     true,
      maxlength: [300, 'La descripción no puede superar 300 caracteres'],
    },
    precio: {
      type:    Number,
      required: [true, 'El precio es obligatorio'],
      min:     [0, 'El precio no puede ser negativo'],
    },
    imagen: {
      type:    String,
      default: '/images/default-product.png',
    },
    categoria: {
      type:     String,
      required: [true, 'La categoría es obligatoria'],
      enum:     {
        values:  CATEGORIAS,
        message: `La categoría debe ser una de: ${CATEGORIAS.join(', ')}`,
      },
      lowercase: true,
    },
    disponible: {
      type:    Boolean,
      default: true,
    },
    stock: {
      type:    Number,
      default: null,   // null = sin control de stock
      min:     0,
    },
    destacado: {
      type:    Boolean,
      default: false,
    },
  },
  {
    timestamps: true,         // agrega createdAt y updatedAt
    versionKey: false,
  }
);

// Índices para búsqueda eficiente
productoSchema.index({ nombre: 'text', descripcion: 'text' });
productoSchema.index({ categoria: 1 });
productoSchema.index({ disponible: 1 });

module.exports = mongoose.model('Producto', productoSchema);
