require('dotenv').config(); // 🔴 CRÍTICO: Esto carga las variables de tu archivo .env
const { Sequelize } = require('sequelize');

// Usamos las variables del .env si existen, o los valores por defecto locales
const sequelize = new Sequelize(
  process.env.DB_NAME || 'master', 
  process.env.DB_USER || null,     // null le indica que intente usar la cuenta de Windows activa
  process.env.DB_PASSWORD || null, 
  {
    host: process.env.DB_HOST || 'MESAROMEROPC',
    dialect: 'mssql', 
    dialectOptions: {
      options: {
        encrypt: false, 
        trustServerCertificate: true
      }
    },
    logging: false 
  }
);

module.exports = sequelize;