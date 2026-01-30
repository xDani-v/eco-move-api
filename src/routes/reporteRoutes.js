// src/routes/reporteRoutes.js
const express = require('express');
const router = express.Router();
const reporteController = require('../controllers/reporteController');

router.get('/clientes-multiples-alquileres', reporteController.clientesConMasDeUnAlquiler);
router.get('/vehiculos-mas-alquilados', reporteController.vehiculosMasAlquilados);
router.get('/alquileres-con-descuentos', reporteController.alquileresConDescuentos);
router.get('/total-recaudado', reporteController.totalRecaudado);
router.get('/clientes-multa-mayor-deposito', reporteController.clientesMultaMayorDeposito);

module.exports = router;
