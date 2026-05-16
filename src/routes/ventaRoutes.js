const express = require('express');
const router = express.Router();
const { registrarVenta } = require('../controllers/ventaController');

router.post('/', registrarVenta);

module.exports = router;