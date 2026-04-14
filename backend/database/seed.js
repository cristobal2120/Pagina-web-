/**
 * CLAVEX — Seed Script
 * =====================
 * Pobla la base de datos con productos de ejemplo.
 * Ejecutar una sola vez: node database/seed.js
 */

require('dotenv').config({ path: '../.env' });
const mongoose  = require('mongoose');
const Producto  = require('../models/producto.model');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/clavex';

const productosIniciales = [
  {
    nombre: 'Taladro Industrial Bosch 750W',
    descripcion: 'Herramienta de alta potencia para trabajos exigentes en concreto, madera y metal. Velocidad variable y mandril rápido.',
    precio: 285000,
    imagen: '/images/taladro.png',
    categoria: 'herramientas',
    stock: 15,
    destacado: true,
  },
  {
    nombre: 'Tornillos Autoperforantes 1"',
    descripcion: 'Caja x 500 unidades. Acero galvanizado de alta resistencia para drywall y estructura metálica. Punta tipo broca.',
    precio: 22000,
    imagen: '/images/tornillos.png',
    categoria: 'fijacion',
    stock: 200,
    destacado: false,
  },
  {
    nombre: 'Cable THHN Calibre 12 AWG',
    descripcion: 'Cable eléctrico certificado, rollo de 100 metros. Ideal para instalaciones residenciales y comerciales. Norma NTC.',
    precio: 98000,
    imagen: '/images/cable.png',
    categoria: 'electricidad',
    stock: 40,
    destacado: true,
  },
  {
    nombre: 'Pintura Vinílica Interior 4L',
    descripcion: 'Alta cubrición y secado rápido. Rendimiento 12 m²/L. Resistente a humedad. Disponible en más de 30 colores.',
    precio: 65000,
    imagen: '/images/pintura.png',
    categoria: 'pintura',
    stock: 60,
    destacado: false,
  },
  {
    nombre: 'Tubería PVC Presión ½"',
    descripcion: 'Tubería certificada para instalaciones hidráulicas de agua potable. Barra de 6 metros. Norma NTC 382.',
    precio: 18000,
    imagen: '/images/tuberia.png',
    categoria: 'plomeria',
    stock: 300,
    destacado: false,
  },
  {
    nombre: 'Martillo de Orejas 20oz',
    descripcion: 'Cabeza de acero forjado con mango antivibración de fibra de vidrio. Herramienta profesional de alta durabilidad.',
    precio: 42000,
    imagen: '/images/martillo.png',
    categoria: 'herramientas',
    stock: 30,
    destacado: false,
  },
  {
    nombre: 'Varilla Corrugada 3/8" x 6m',
    descripcion: 'Acero de refuerzo para concreto armado. Alta resistencia a la tracción. Norma NTC 2289. Venta por unidad o paquete.',
    precio: 32000,
    imagen: '/images/varilla.png',
    categoria: 'construccion',
    stock: 500,
    destacado: true,
  },
  {
    nombre: 'Casco de Seguridad Tipo I',
    descripcion: 'Protección certificada para obra. ABS de alta resistencia. Sistema de suspensión de 4 puntos. Colores disponibles.',
    precio: 28000,
    imagen: '/images/casco.png',
    categoria: 'seguridad',
    stock: 45,
    destacado: false,
  },
  {
    nombre: 'Pernos Hexagonales A325 ½"',
    descripcion: 'Alta resistencia estructural para uniones metálicas. Incluye tuerca y arandela. Paquete x 50 unidades. Galvanizados.',
    precio: 55000,
    imagen: '/images/pernos.png',
    categoria: 'fijacion',
    stock: 120,
    destacado: false,
  },
  {
    nombre: 'Nivel de Burbuja 60cm',
    descripcion: 'Herramienta de precisión con 3 ampollas. Cuerpo de aluminio con regatones protectores. Exactitud ±0.5mm/m.',
    precio: 38000,
    imagen: '/images/nivel.png',
    categoria: 'herramientas',
    stock: 25,
    destacado: false,
  },
  {
    nombre: 'Alambre Negro Recocido #18',
    descripcion: 'Rollo 1 kg para amarre de varilla en construcción. Acero dulce de alta flexibilidad. Distribución confiable al mayor.',
    precio: 8500,
    imagen: '/images/alambre.png',
    categoria: 'construccion',
    stock: 400,
    destacado: false,
  },
  {
    nombre: 'Interruptor Termomagnético 20A',
    descripcion: 'Breaker bifásico de 20A para tableros eléctricos residenciales y comerciales. Certificado RETIE. Fácil instalación.',
    precio: 48000,
    imagen: '/images/breaker.png',
    categoria: 'electricidad',
    stock: 55,
    destacado: true,
  },
];

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Conectado a MongoDB');

    await Producto.deleteMany({});
    console.log('🗑️  Colección limpiada');

    const creados = await Producto.insertMany(productosIniciales);
    console.log(`🌱 ${creados.length} productos insertados correctamente`);

    console.log('\n📦 Productos creados:');
    creados.forEach(p => console.log(`   · [${p.categoria}] ${p.nombre} — $${p.precio.toLocaleString('es-CO')}`));

  } catch (err) {
    console.error('❌ Error en seed:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Conexión cerrada');
  }
}

seed();
