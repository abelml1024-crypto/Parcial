const express = require('express');
require('dotenv').config();
const { sequelize, testConnection } = require('./config/database');
const productoRoutes = require('./routes/productoRoutes');
const categoriaRoutes = require('./routes/categoriaRoutes');
const ventaRoutes = require('./routes/ventaRoutes'); // <-- Importar rutas de ventas

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Montar endpoints
app.use('/api/productos', productoRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/ventas', ventaRoutes); // <-- Registrar endpoint de ventas

// Cargar modelos complementarios
require('./models/cliente');

const startServer = async () => {
  await testConnection();
  try {
    await sequelize.sync({ alter: true });
    console.log(' Base de datos TiendaDulcesDB sincronizada al 100% en PostgreSQL.');
  } catch (error) {
    console.error(' Error de sincronización:', error);
  }

  app.listen(PORT, () => {
    console.log(` Servidor corriendo en http://localhost:${PORT}`);
  });
};

startServer();