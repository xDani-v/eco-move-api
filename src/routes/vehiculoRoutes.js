// src/routes/vehiculoRoutes.js
const express = require('express');
const router = express.Router();
const vehiculoController = require('../controllers/vehiculoController');

// CRUD de vehículos
router.post('/', vehiculoController.createVehiculo);
router.get('/', vehiculoController.getAllVehiculos);
router.get('/estadisticas', vehiculoController.getEstadisticas);
router.get('/disponibles/:edad', vehiculoController.getVehiculosDisponiblesPorEdad);
router.get('/:id', vehiculoController.getVehiculoById);
router.put('/:id', vehiculoController.updateVehiculo);
router.delete('/:id', vehiculoController.deleteVehiculo);
router.patch('/:id/estado', vehiculoController.cambiarEstado);

module.exports = router;
