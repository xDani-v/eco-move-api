// src/controllers/vehiculoController.js
const Vehiculo = require('../models/Vehiculo');

// Crear nuevo vehículo
exports.createVehiculo = async (req, res) => {
  try {
    // Validar código único
    const codigosPermitidos = ['V01', 'V02', 'V03', 'V04'];
    if (!codigosPermitidos.includes(req.body.codigo)) {
      return res.status(400).json({
        success: false,
        error: 'Código de vehículo no válido. Use: V01, V02, V03 o V04'
      });
    }

    const vehiculo = await Vehiculo.create(req.body);
    res.status(201).json({
      success: true,
      data: vehiculo
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// Obtener todos los vehículos
exports.getAllVehiculos = async (req, res) => {
  try {
    const disponibles = req.query.disponibles === 'true';
    const vehiculos = await Vehiculo.findAll(disponibles);

    res.status(200).json({
      success: true,
      count: vehiculos.length,
      data: vehiculos
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Obtener vehículos disponibles por edad
exports.getVehiculosDisponiblesPorEdad = async (req, res) => {
  try {
    const { edad } = req.params;

    if (!edad || isNaN(edad)) {
      return res.status(400).json({
        success: false,
        error: 'Edad no válida'
      });
    }

    const vehiculos = await Vehiculo.getDisponiblesPorEdad(parseInt(edad));

    res.status(200).json({
      success: true,
      count: vehiculos.length,
      data: vehiculos
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Obtener vehículo por ID
exports.getVehiculoById = async (req, res) => {
  try {
    const vehiculo = await Vehiculo.findById(req.params.id);

    if (!vehiculo) {
      return res.status(404).json({
        success: false,
        error: 'Vehículo no encontrado'
      });
    }

    res.status(200).json({
      success: true,
      data: vehiculo
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Actualizar vehículo
exports.updateVehiculo = async (req, res) => {
  try {
    const vehiculo = await Vehiculo.update(req.params.id, req.body);

    if (!vehiculo) {
      return res.status(404).json({
        success: false,
        error: 'Vehículo no encontrado'
      });
    }

    res.status(200).json({
      success: true,
      data: vehiculo
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// Eliminar vehículo
exports.deleteVehiculo = async (req, res) => {
  try {
    // Verificar si el vehículo tiene alquileres activos
    const db = require('../config/database');
    const checkQuery = `
      SELECT COUNT(*) FROM alquileres
      WHERE vehiculo_id = $1 AND estado = 'ACTIVO'`;

    const checkResult = await db.query(checkQuery, [req.params.id]);

    if (parseInt(checkResult.rows[0].count) > 0) {
      return res.status(400).json({
        success: false,
        error: 'No se puede eliminar el vehículo porque tiene alquileres activos'
      });
    }

    const vehiculo = await Vehiculo.delete(req.params.id);

    if (!vehiculo) {
      return res.status(404).json({
        success: false,
        error: 'Vehículo no encontrado'
      });
    }

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Cambiar estado del vehículo
exports.cambiarEstado = async (req, res) => {
  try {
    const { estado } = req.body;
    const estadosPermitidos = ['DISPONIBLE', 'ALQUILADO', 'MANTENIMIENTO'];

    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({
        success: false,
        error: `Estado no válido. Use: ${estadosPermitidos.join(', ')}`
      });
    }

    const vehiculo = await Vehiculo.cambiarEstado(req.params.id, estado);

    if (!vehiculo) {
      return res.status(404).json({
        success: false,
        error: 'Vehículo no encontrado'
      });
    }

    res.status(200).json({
      success: true,
      data: vehiculo
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

// Obtener estadísticas de vehículos
exports.getEstadisticas = async (req, res) => {
  try {
    const db = require('../config/database');

    const query = `
      SELECT
        v.estado,
        COUNT(*) as cantidad,
        ROUND((COUNT(*) * 100.0 / (SELECT COUNT(*) FROM vehiculos)), 2) as porcentaje
      FROM vehiculos v
      GROUP BY v.estado
      ORDER BY cantidad DESC`;

    const result = await db.query(query);

    // Total recaudado por vehículo
    const queryRecaudacion = `
      SELECT
        v.id,
        v.nombre,
        v.codigo,
        COUNT(a.id) as total_alquileres,
        COALESCE(SUM(a.total_pagar), 0) as total_recaudado,
        COALESCE(SUM(a.multa_retraso), 0) as total_multas
      FROM vehiculos v
      LEFT JOIN alquileres a ON v.id = a.vehiculo_id
      GROUP BY v.id, v.nombre, v.codigo
      ORDER BY total_recaudado DESC`;

    const recaudacionResult = await db.query(queryRecaudacion);

    res.status(200).json({
      success: true,
      data: {
        estados: result.rows,
        recaudacion: recaudacionResult.rows
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
