// src/controllers/alquilerController.js
const Alquiler = require('../models/Alquiler');
const Cliente = require('../models/Cliente');
const Vehiculo = require('../models/Vehiculo');
const Calculos = require('../utils/calculos');

// src/controllers/alquilerController.js - VERSIÓN CORREGIDA
exports.createAlquiler = async (req, res) => {
  try {
    const { cliente_id, vehiculo_id, fecha_inicio, fecha_tentativa_devolucion } = req.body;

    // Validar que existan cliente y vehículo
    const cliente = await Cliente.findById(cliente_id);
    const vehiculo = await Vehiculo.findById(vehiculo_id);

    if (!cliente) {
      return res.status(404).json({
        success: false,
        error: 'Cliente no encontrado'
      });
    }

    if (!vehiculo) {
      return res.status(404).json({
        success: false,
        error: 'Vehículo no encontrado'
      });
    }

    // Validar que el vehículo esté disponible
    if (vehiculo.estado !== 'DISPONIBLE') {
      return res.status(400).json({
        success: false,
        error: 'El vehículo no está disponible para alquiler'
      });
    }

    // Validar edad del cliente
    const edadValida = Calculos.validarEdad(
      cliente.fecha_nacimiento,
      vehiculo.edad_minima
    );

    if (!edadValida) {
      return res.status(400).json({
        success: false,
        error: `El cliente no cumple con la edad mínima requerida (${vehiculo.edad_minima} años)`
      });
    }

    // Calcular días
    const dias = Calculos.calcularDias(fecha_inicio, fecha_tentativa_devolucion);

    if (dias <= 0) {
      return res.status(400).json({
        success: false,
        error: 'La fecha tentativa debe ser posterior a la fecha de inicio'
      });
    }

    // Calcular costos
    const calculo = Calculos.calcularCostoAlquiler(
      vehiculo.tarifa_diaria,
      dias,
      cliente.es_frecuente
    );

    console.log('Cálculo obtenido:', calculo); // Para debug

    // Preparar datos del alquiler - NOMBRES CORRECTOS PARA LA BD
    const alquilerData = {
      cliente_id,
      vehiculo_id,
      fecha_inicio,
      fecha_tentativa_devolucion,
      dias: calculo.dias,
      importe: calculo.importe,
      descuento_uso_extendido: calculo.descuentoUsoExtendido,
      descuento_cliente_frecuente: calculo.descuentoClienteFrecuente,
      deposito: calculo.deposito,
      total_pagar: calculo.totalPagar  // ← totalPagar se asigna a total_pagar
    };

    console.log('Datos para insertar:', alquilerData); // Para debug

    // Crear alquiler
    const alquiler = await Alquiler.create(alquilerData);

    // Actualizar estado del vehículo a ALQUILADO
    await Vehiculo.cambiarEstado(vehiculo_id, 'ALQUILADO');

    res.status(201).json({
      success: true,
      data: alquiler
    });

  } catch (error) {

  }
};

exports.procesarDevolucion = async (req, res) => {
  try {
    const { alquiler_id, fecha_real_devolucion } = req.body;

    // Obtener alquiler
    const alquiler = await Alquiler.findById(alquiler_id);

    if (!alquiler) {
      return res.status(404).json({
        success: false,
        error: 'Alquiler no encontrado'
      });
    }

    if (alquiler.estado_alquiler !== 'ACTIVO') {
      return res.status(400).json({
        success: false,
        error: 'Este alquiler ya ha sido devuelto o cancelado',
        data: alquiler
      });
    }

    // Obtener vehículo para la tarifa diaria
    const vehiculo = await Vehiculo.findById(alquiler.vehiculo_id);

    // Calcular multas
    const multaCalculada = Calculos.calcularMulta(
      alquiler.fecha_tentativa_devolucion,
      fecha_real_devolucion,
      vehiculo.tarifa_diaria,
      alquiler.deposito
    );

    // Procesar devolución
    const resultado = await Alquiler.procesarDevolucion(
      alquiler_id,
      fecha_real_devolucion,
      multaCalculada
    );

    res.status(200).json({
      success: true,
      data: resultado
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
};

exports.getAllAlquileres = async (req, res) => {
  try {
    const alquileres = await Alquiler.findAll();
    res.status(200).json({
      success: true,
      count: alquileres.length,
      data: alquileres
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

exports.getAlquileresActivos = async (req, res) => {
  try {
    const alquileres = await Alquiler.findActivos();
    res.status(200).json({
      success: true,
      count: alquileres.length,
      data: alquileres
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};
