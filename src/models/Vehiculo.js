// src/models/Vehiculo.js
const db = require('../config/database');

class Vehiculo {
  // Crear nuevo vehículo
  static async create(vehiculoData) {
    const { id, codigo, nombre, tarifa_diaria, edad_minima, estado } = vehiculoData;

    const query = `
      INSERT INTO vehiculos (id, codigo, nombre, tarifa_diaria, edad_minima, estado)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`;

    const values = [id, codigo, nombre, tarifa_diaria, edad_minima || null, estado || 'DISPONIBLE'];

    try {
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Obtener todos los vehículos
  static async findAll(disponibles = false) {
    let query = 'SELECT * FROM vehiculos';

    if (disponibles) {
      query += " WHERE estado = 'DISPONIBLE'";
    }

    query += ' ORDER BY codigo';

    try {
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener vehículo por ID
  static async findById(id) {
    const query = 'SELECT * FROM vehiculos WHERE id = $1';

    try {
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Actualizar vehículo
  static async update(id, vehiculoData) {
    const { codigo, nombre, tarifa_diaria, edad_minima, estado } = vehiculoData;

    const query = `
      UPDATE vehiculos
      SET codigo = $1, nombre = $2, tarifa_diaria = $3,
          edad_minima = $4, estado = $5
      WHERE id = $6
      RETURNING *`;

    const values = [codigo, nombre, tarifa_diaria, edad_minima, estado, id];

    try {
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Eliminar vehículo
  static async delete(id) {
    const query = 'DELETE FROM vehiculos WHERE id = $1 RETURNING *';

    try {
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Cambiar estado del vehículo
  static async cambiarEstado(id, nuevoEstado) {
    const query = `
      UPDATE vehiculos
      SET estado = $1
      WHERE id = $2
      RETURNING *`;

    try {
      const result = await db.query(query, [nuevoEstado, id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Obtener vehículos disponibles para alquiler según edad
  static async getDisponiblesPorEdad(edadCliente) {
    const query = `
      SELECT * FROM vehiculos
      WHERE estado = 'DISPONIBLE'
        AND (edad_minima IS NULL OR edad_minima <= $1)
      ORDER BY codigo`;

    try {
      const result = await db.query(query, [edadCliente]);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Vehiculo;
