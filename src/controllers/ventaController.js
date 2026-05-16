const { sequelize } = require('../config/database');
const Venta = require('../models/venta');
const DetalleVenta = require('../models/detalleVenta');
const Producto = require('../models/producto');

const registrarVenta = async (req, res) => {
  // Iniciamos una transacción administrada por Sequelize
  const t = await sequelize.transaction();

  try {
    const { clienteId, productos } = req.body; // 'productos' será un array de { productoId, cantidad }
    let totalVenta = 0;
    const detallesABuscarYCrear = [];

    // 1. Validar existencias y calcular precios
    for (const item of productos) {
      const prod = await Producto.findByPk(item.productoId, { transaction: t });
      
      if (!prod) {
        throw new Error(`El producto con ID ${item.productoId} no existe.`);
      }

      if (prod.stock < item.cantidad) {
        throw new Error(`Stock insuficiente para ${prod.nombre}. Disponibles: ${prod.stock}`);
      }

      // Descontar del inventario
      prod.stock -= item.cantidad;
      await prod.save({ transaction: t });

      const subtotal = prod.price || prod.precio * item.cantidad; // Maneja el campo según lo definiste
      totalVenta += Number(subtotal);

      detallesABuscarYCrear.push({
        productoId: prod.id,
        cantidad: item.cantidad,
        precioUnitario: prod.precio
      });
    }

    // 2. Crear la cabecera de la Venta
    const nuevaVenta = await Venta.create({
      clienteId,
      total: totalVenta
    }, { transaction: t });

    // 3. Crear los detalles de la venta vinculados al ID de la cabecera
    const detallesConVenta = detallesABuscarYCrear.map(detalle => ({
      ...detalle,
      ventaId: nuevaVenta.id
    }));

    await DetalleVenta.bulkCreate(detallesConVenta, { transaction: t });

    // Si todo salió bien, guardamos cambios firmemente en Postgres
    await t.commit();

    res.status(201).json({
      mensaje: 'Venta registrada con éxito',
      id_venta: nuevaVenta.id,
      total: totalVenta
    });

  } catch (error) {
    // Si algo falló, hacemos Rollback y Postgres borra el intento fallido automáticamente
    await t.rollback();
    res.status(400).json({ mensaje: 'Error al procesar la venta', error: error.message });
  }
};

module.exports = { registrarVenta };