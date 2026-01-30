// src/controllers/reporteController.js
const db = require('../config/database');

exports.clientesConMasDeUnAlquiler = async (req, res) => {
  try {
    const query = `
      SELECT
        c.id,
        c.dni,
        c.nombre || ' ' || c.apellido as nombre_completo,
        COUNT(a.id) as total_alquileres
      FROM clientes c
      JOIN alquileres a ON c.id = a.cliente_id
      GROUP BY c.id, c.dni, c.nombre, c.apellido
      HAVING COUNT(a.id) > 1
      ORDER BY total_alquileres DESC`;

    const result = await db.query(query);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.vehiculosMasAlquilados = async (req, res) => {
  try {
    const query = `
      SELECT
        v.id,
        v.nombre,
        COUNT(a.id) as veces_alquilado,
        SUM(a.total_pagar) as total_recaudado
      FROM vehiculos v
      JOIN alquileres a ON v.id = a.vehiculo_id
      GROUP BY v.id, v.nombre
      ORDER BY veces_alquilado DESC`;

    const result = await db.query(query);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.alquileresConDescuentos = async (req, res) => {
  try {
    const query = `
      SELECT
        a.codigo_alquiler,
        c.nombre || ' ' || c.apellido as cliente,
        v.nombre as vehiculo,
        a.dias,
        a.importe,
        a.descuento_uso_extendido,
        a.descuento_cliente_frecuente,
        a.total_pagar
      FROM alquileres a
      JOIN clientes c ON a.cliente_id = c.id
      JOIN vehiculos v ON a.vehiculo_id = v.id
      WHERE a.descuento_uso_extendido > 0
        AND a.descuento_cliente_frecuente > 0
      ORDER BY a.total_pagar DESC`;

    const result = await db.query(query);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.totalRecaudado = async (req, res) => {
  try {
    const query = `
      SELECT
        SUM(a.importe) as importe_neto,
        SUM(a.deposito) as total_depositos,
        SUM(a.multa_retraso) as total_multas,
        SUM(a.importe + a.deposito + a.multa_retraso) as total_recaudado
      FROM alquileres a
      WHERE a.estado = 'DEVUELTO'`;

    const result = await db.query(query);

    res.status(200).json({
      success: true,
      data: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
// src/controllers/reporteController.js - Método corregido
exports.clientesMultaMayorDeposito = async (req, res) => {
  try {
    const query = `
      SELECT
        c.id,
        c.dni,
        c.nombre || ' ' || c.apellido as cliente,
        a.codigo_alquiler,
        d.dias_mora,
        d.multa_total as multa_retraso,
        a.deposito,
        (d.multa_total - a.deposito) as excedente_pagado,
        d.fecha_devolucion
      FROM devoluciones d
      JOIN alquileres a ON d.alquiler_id = a.id
      JOIN clientes c ON a.cliente_id = c.id
      WHERE d.dias_mora > 0
        AND d.multa_total > a.deposito
      ORDER BY d.dias_mora DESC`;

    const result = await db.query(query);

    res.status(200).json({
      success: true,
      count: result.rows.length,
      data: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
