// src/utils/calculos.js
const { differenceInDays } = require('date-fns');

class Calculos {
  // Calcular días entre dos fechas
  static calcularDias(fechaInicio, fechaFin) {
    return differenceInDays(new Date(fechaFin), new Date(fechaInicio));
  }

  // Calcular costo de alquiler
  static calcularCostoAlquiler(tarifaDiaria, dias, esClienteFrecuente) {
    const importe = dias * tarifaDiaria;

    // Descuento por uso extendido (más de 5 días)
    let descuentoUsoExtendido = 0;
    if (dias > 5) {
      descuentoUsoExtendido = importe * 0.15;
    }

    // Descuento por cliente frecuente
    let descuentoClienteFrecuente = 0;
    if (esClienteFrecuente) {
      descuentoClienteFrecuente = (importe - descuentoUsoExtendido) * 0.10;
    }

    // Depósito (12% del importe)
    const deposito = importe * 0.12;

    // Total a pagar
    const totalPagar = importe - descuentoUsoExtendido - descuentoClienteFrecuente + deposito;

    return {
      dias,
      importe: parseFloat(importe.toFixed(2)),
      descuentoUsoExtendido: parseFloat(descuentoUsoExtendido.toFixed(2)),
      descuentoClienteFrecuente: parseFloat(descuentoClienteFrecuente.toFixed(2)),
      deposito: parseFloat(deposito.toFixed(2)),
      totalPagar: parseFloat(totalPagar.toFixed(2))
    };
  }

  // Calcular multas por retraso
  static calcularMulta(fechaTentativa, fechaReal, tarifaDiaria, deposito) {
    const diasMora = differenceInDays(new Date(fechaReal), new Date(fechaTentativa));

    if (diasMora <= 0) {
      return {
        diasMora: 0,
        multaTotal: 0,
        depositoRetenido: 0,
        depositoDevuelto: deposito,
        diferenciaPagar: 0
      };
    }

    // Multa del 10% de la tarifa diaria por cada día extra
    const multaPorDia = tarifaDiaria * 0.10;
    const multaTotal = multaPorDia * diasMora;

    // Calcular depósito devuelto
    let depositoDevuelto = deposito;
    let depositoRetenido = 0;
    let diferenciaPagar = 0;

    if (multaTotal > deposito) {
      diferenciaPagar = multaTotal - deposito;
      depositoDevuelto = 0;
      depositoRetenido = deposito;
    } else {
      depositoDevuelto = deposito - multaTotal;
      depositoRetenido = multaTotal;
    }

    return {
      diasMora,
      multaTotal: parseFloat(multaTotal.toFixed(2)),
      depositoRetenido: parseFloat(depositoRetenido.toFixed(2)),
      depositoDevuelto: parseFloat(depositoDevuelto.toFixed(2)),
      diferenciaPagar: parseFloat(diferenciaPagar.toFixed(2))
    };
  }

  // Validar edad del cliente
  static validarEdad(fechaNacimiento, edadMinima) {
    if (edadMinima === null) return true;

    const hoy = new Date();
    const nacimiento = new Date(fechaNacimiento);

    let edad = hoy.getFullYear() - nacimiento.getFullYear();
    const mes = hoy.getMonth() - nacimiento.getMonth();

    if (mes < 0 || (mes === 0 && hoy.getDate() < nacimiento.getDate())) {
      edad--;
    }

    return edad >= edadMinima;
  }
}

module.exports = Calculos;
