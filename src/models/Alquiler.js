// src/models/Alquiler.js
const db = require('../config/database');
const { differenceInDays } = require('date-fns');

class Alquiler {
  // Crear nuevo alquiler
  static async create(alquilerData) {
    const {
      cliente_id,
      vehiculo_id,
      fecha_inicio,
      fecha_tentativa_devolucion,
      dias,
      importe,
      descuento_uso_extendido,
      descuento_cliente_frecuente,
      deposito,
      total_pagar
    } = alquilerData;

    const query = `
      INSERT INTO alquileres (
        cliente_id, vehiculo_id, fecha_inicio, fecha_tentativa_devolucion,
        dias, importe, descuento_uso_extendido, descuento_cliente_frecuente,
        deposito, total_pagar
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`;

    const values = [
      cliente_id, vehiculo_id, fecha_inicio, fecha_tentativa_devolucion,
      dias, importe, descuento_uso_extendido, descuento_cliente_frecuente,
      deposito, total_pagar
    ];

    try {
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Obtener todos los alquileres
  static async findAll() {
    const query = `
      SELECT a.*,
             c.nombre || ' ' || c.apellido as cliente_nombre,
             v.nombre as vehiculo_nombre,
             v.codigo as vehiculo_codigo
      FROM alquileres a
      JOIN clientes c ON a.cliente_id = c.id
      JOIN vehiculos v ON a.vehiculo_id = v.id
      ORDER BY a.fecha_inicio DESC`;

    try {
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener alquiler por ID
  static async findById(id) {
    const query = `
      SELECT a.*, a.estado as estado_alquiler,
             c.*,
             v.*,
             c.nombre || ' ' || c.apellido as cliente_nombre,
             v.nombre as vehiculo_nombre
      FROM alquileres a
      JOIN clientes c ON a.cliente_id = c.id
      JOIN vehiculos v ON a.vehiculo_id = v.id
      WHERE a.id = $1`;

    try {
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Obtener alquileres activos
  static async findActivos() {
    const query = `
      SELECT a.*,
             c.nombre || ' ' || c.apellido as cliente_nombre,
             v.nombre as vehiculo_nombre
      FROM alquileres a
      JOIN clientes c ON a.cliente_id = c.id
      JOIN vehiculos v ON a.vehiculo_id = v.id
      WHERE a.estado = 'ACTIVO'
      ORDER BY a.fecha_tentativa_devolucion`;

    try {
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Procesar devolución
  static async procesarDevolucion(alquilerId, fechaRealDevolucion, multaCalculada) {
    const { dias_mora, multa_total, deposito_retenido, diferencia_pagar } = multaCalculada;

    // Iniciar transacción
    await db.query('BEGIN');

    try {
      // Actualizar alquiler
      const updateAlquilerQuery = `
        UPDATE alquileres
        SET fecha_real_devolucion = $1,
            multa_retraso = $2,
            deposito_devuelto = $3,
            estado = 'DEVUELTO'
        WHERE id = $4
        RETURNING *`;

      const alquilerResult = await db.query(updateAlquilerQuery, [
        fechaRealDevolucion,
        multa_total,
        deposito_retenido,
        alquilerId
      ]);

      // Insertar registro en devoluciones
      const insertDevolucionQuery = `
        INSERT INTO devoluciones (
          alquiler_id, fecha_devolucion, dias_mora,
          multa_total, deposito_retenido, diferencia_pagar
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`;

      const devolucionResult = await db.query(insertDevolucionQuery, [
        alquilerId,
        fechaRealDevolucion,
        dias_mora,
        multa_total,
        deposito_retenido,
        diferencia_pagar
      ]);

      // Actualizar estado del vehículo a DISPONIBLE
      const vehiculoId = alquilerResult.rows[0].vehiculo_id;
      await db.query(
        "UPDATE vehiculos SET estado = 'DISPONIBLE' WHERE id = $1",
        [vehiculoId]
      );

      await db.query('COMMIT');

      return {
        alquiler: alquilerResult.rows[0],
        devolucion: devolucionResult.rows[0]
      };

    } catch (error) {
      await db.query('ROLLBACK');
      throw error;
    }
  }
}

module.exports = Alquiler;
