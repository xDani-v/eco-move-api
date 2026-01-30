// src/routes/alquilerRoutes.js
const express = require('express');
const router = express.Router();
const alquilerController = require('../controllers/alquilerController');

// Rutas de alquileres
router.post('/', alquilerController.createAlquiler);
router.post('/devolucion', alquilerController.procesarDevolucion);
router.get('/', alquilerController.getAllAlquileres);
router.get('/activos', alquilerController.getAlquileresActivos);

module.exports = router;
