// src/models/Cliente.js
const db = require('../config/database');

class Cliente {
  // Crear nuevo cliente
  static async create(clienteData) {
    const { dni, nombre, apellido, fecha_nacimiento, email, telefono, es_frecuente } = clienteData;

    const query = `
      INSERT INTO clientes (dni, nombre, apellido, fecha_nacimiento, email, telefono, es_frecuente)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`;

    const values = [dni, nombre, apellido, fecha_nacimiento, email, telefono, es_frecuente || false];

    try {
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Obtener todos los clientes
  static async findAll() {
    const query = `
      SELECT *,
             EXTRACT(YEAR FROM AGE(fecha_nacimiento)) as edad,
             nombre || ' ' || apellido as nombre_completo
      FROM clientes
      ORDER BY fecha_registro DESC`;

    try {
      const result = await db.query(query);
      return result.rows;
    } catch (error) {
      throw error;
    }
  }

  // Obtener cliente por ID
  static async findById(id) {
    const query = 'SELECT * FROM clientes WHERE id = $1';

    try {
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Actualizar cliente
  static async update(id, clienteData) {
    const { dni, nombre, apellido, fecha_nacimiento, email, telefono, es_frecuente } = clienteData;

    const query = `
      UPDATE clientes
      SET dni = $1, nombre = $2, apellido = $3,
          fecha_nacimiento = $4, email = $5, telefono = $6, es_frecuente = $7
      WHERE id = $8
      RETURNING *`;

    const values = [dni, nombre, apellido, fecha_nacimiento, email, telefono, es_frecuente, id];

    try {
      const result = await db.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Eliminar cliente
  static async delete(id) {
    const query = 'DELETE FROM clientes WHERE id = $1 RETURNING *';

    try {
      const result = await db.query(query, [id]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Buscar cliente por DNI
  static async findByDni(dni) {
    const query = 'SELECT * FROM clientes WHERE dni = $1';

    try {
      const result = await db.query(query, [dni]);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }
}

module.exports = Cliente;
