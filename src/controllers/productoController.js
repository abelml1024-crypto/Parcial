const Producto = require('../models/producto');
const Categoria = require('../models/categoria');

// Obtener todos los productos incluyendo su categoría
const obtenerProductos = async (req, res) => {
  try {
    const productos = await Producto.findAll({
      include: { model: Categoria, as: 'categoria', attributes: ['nombre'] }
    });
    res.json(productos);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener productos', error: error.message });
  }
};

// Crear un nuevo producto
const crearProducto = async (req, res) => {
  try {
    const { nombre, precio, stock, categoriaId } = req.body;
    const nuevoProducto = await Producto.create({ nombre, precio, stock, categoriaId });
    res.status(201).json(nuevoProducto);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al crear producto', error: error.message });
  }
};

module.exports = {
  obtenerProductos,
  crearProducto
};