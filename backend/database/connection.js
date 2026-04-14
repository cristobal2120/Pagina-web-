/**
 * CLAVEX — Database Connection
 * ==============================
 * Conexión a MongoDB mediante Mongoose.
 *
 * Variables de entorno necesarias en .env:
 *   MONGO_URI=mongodb://localhost:27017/clavex
 *
 * Si prefieres PostgreSQL, MySQL u otra DB,
 * reemplaza este módulo y ajusta el modelo.
 */

const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/clavex';

  try {
    await mongoose.connect(uri, {
      useNewUrlParser:    true,
      useUnifiedTopology: true,
    });
    console.log(`✅ MongoDB conectado: ${mongoose.connection.host}`);
  } catch (error) {
    console.error('❌ Error conectando a MongoDB:', error.message);
    process.exit(1);   // Detiene el servidor si no hay DB
  }
};

module.exports = connectDB;
