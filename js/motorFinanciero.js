(function (espacio) {
  'use strict';

  const VALORES_INICIALES = {
    monto: 200000,
    tasaAnual: 6.0,
    plazoMeses: 60,
    mesSalida: 24,
    alquilerReferencia: 2500,
    costosAdicionales: 0,
  };

  const ATAJOS_PERMANENCIA = [
    { etiqueta: '1 año', salida: 12 },
    { etiqueta: '2 años', salida: 24 },
    { etiqueta: '3 años', salida: 36 },
    { etiqueta: '5 años', salida: 60 },
  ];

  const DATOS_SALIDA_VACIOS = {
    saldoPendiente: 0,
    totalPagado: 0,
    totalInteres: 0,
    costosAdicionales: 0,
    totalCapital: 0,
    recuperado: 0,
    porcentajeRecuperado: 0,
    porcentajeDeuda: 0,
    alquilerMensualEquivalente: 0,
    ahorroMensual: 0,
    costoTotalAlquiler: 0,
    costoTotalAnticretico: 0,
    ahorroTotal: 0,
    esVentajoso: null,
  };

  /**
   * Formatea un número como moneda en bolivianos (Bs).
   */
  function formatearMoneda(valor) {
    if (valor === null || valor === undefined || Number.isNaN(valor)) return 'Bs 0,00';
    return new Intl.NumberFormat('es-BO', {
      style: 'currency',
      currency: 'BOB',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
      .format(valor)
      .replace('BOB', 'Bs ');
  }

  /**
   * Formatea un monto numérico con separadores y dos decimales.
   */
  function formatearMonto(valor) {
    if (valor === null || valor === undefined || Number.isNaN(valor)) return '0,00';
    return new Intl.NumberFormat('es-BO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(valor);
  }

  /**
   * Limita un número dentro del intervalo [minimo, maximo].
   */
  function limitarRango(valor, minimo, maximo) {
    return Math.min(maximo, Math.max(minimo, valor));
  }

  /**
   * Escapa caracteres especiales para inserción segura en HTML.
   */
  function escaparHtml(texto) {
    return String(texto)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Calcula el plan de amortización con cuota fija francesa y liquidación al mes de salida.
   */
  function calcularSimulacion(
    monto,
    tasaAnual,
    plazoTotalMeses,
    mesSalida,
    alquilerReferencia,
    costosAdicionales = 0
  ) {
    const capitalInicial = Math.max(0, parseFloat(monto) || 0);
    const tasaPorcentualAnual = Math.max(0, parseFloat(tasaAnual) || 0);
    const cantidadMeses = Math.max(1, parseInt(plazoTotalMeses, 10) || 1);
    const mesObjetivo = limitarRango(parseInt(mesSalida, 10) || 1, 1, cantidadMeses);
    const alquilerMercado = Math.max(0, parseFloat(alquilerReferencia) || 0);
    const gastosExtra = Math.max(0, parseFloat(costosAdicionales) || 0);

    const tasaMensual = tasaPorcentualAnual / 100 / 12;
    let cuotaMensual = 0;

    if (tasaMensual === 0) {
      cuotaMensual = capitalInicial / cantidadMeses;
    } else {
      const factor = Math.pow(1 + tasaMensual, cantidadMeses);
      cuotaMensual = capitalInicial * ((tasaMensual * factor) / (factor - 1));
    }

    let saldo = capitalInicial;
    let totalInteres = 0;
    let totalCapital = 0;
    let totalPagado = 0;
    let datosSalida = null;
    const cronograma = [];

    for (let indiceMes = 1; indiceMes <= cantidadMeses; indiceMes++) {
      const interes = saldo * tasaMensual;
      let capitalAmortizado = cuotaMensual - interes;
      let cuotaActual = cuotaMensual;

      if (indiceMes === cantidadMeses) {
        capitalAmortizado = saldo;
        cuotaActual = capitalAmortizado + interes;
      }

      let saldoFinal = saldo - capitalAmortizado;
      if (saldoFinal < 0.005) saldoFinal = 0;

      cronograma.push({
        mes: indiceMes,
        saldoInicial: saldo,
        cuota: cuotaActual,
        interes,
        capitalAmortizado,
        saldoFinal,
      });

      if (indiceMes <= mesObjetivo) {
        totalInteres += interes;
        totalCapital += capitalAmortizado;
        totalPagado += cuotaActual;
      }

      if (indiceMes === mesObjetivo) {
        const recuperado = capitalInicial - saldoFinal;
        const costoTotalAnticretico = totalInteres + gastosExtra;
        const alquilerMensualEquivalente = mesObjetivo > 0 ? costoTotalAnticretico / mesObjetivo : 0;
        const ahorroMensual = alquilerMercado > 0 ? alquilerMercado - alquilerMensualEquivalente : 0;
        const costoTotalAlquiler = alquilerMercado * mesObjetivo;
        const ahorroTotal = costoTotalAlquiler - costoTotalAnticretico;

        datosSalida = {
          saldoPendiente: saldoFinal,
          totalPagado,
          totalInteres,
          costosAdicionales: gastosExtra,
          totalCapital,
          recuperado: Math.max(0, recuperado),
          porcentajeRecuperado: capitalInicial > 0 ? (recuperado / capitalInicial) * 100 : 0,
          porcentajeDeuda: capitalInicial > 0 ? (saldoFinal / capitalInicial) * 100 : 0,
          alquilerMensualEquivalente,
          ahorroMensual,
          costoTotalAlquiler,
          costoTotalAnticretico,
          ahorroTotal,
          esVentajoso: alquilerMercado > 0 ? ahorroTotal >= 0 : null,
        };
      }

      saldo = saldoFinal;
    }

    return {
      cuotaMensual,
      cronograma,
      datosSalida: datosSalida || DATOS_SALIDA_VACIOS,
    };
  }

  /**
   * Exporta el cronograma de pagos y los supuestos del escenario en formato CSV.
   */
  function exportarCSV(cronograma, mesSalida, supuestos) {
    const encabezados = [
      'Mes',
      'Saldo Inicial (Bs)',
      'Cuota Total (Bs)',
      'Interes (Costo Bs)',
      'Capital Amortizado (Bs)',
      'Saldo Deudor (Bs)',
      'Mes de Salida',
    ];

    const filas = cronograma.map((fila) => [
      fila.mes,
      fila.saldoInicial.toFixed(2),
      fila.cuota.toFixed(2),
      fila.interes.toFixed(2),
      fila.capitalAmortizado.toFixed(2),
      fila.saldoFinal.toFixed(2),
      fila.mes === parseInt(mesSalida, 10) ? 'SI (SALIDA)' : 'NO',
    ]);

    const filasSupuestos = [
      ['SIMULADOR ANTICRETICO — SUPUESTOS'],
      ['Fecha de exportacion', new Date().toLocaleDateString('es-BO')],
      ['Monto anticretico (Bs)', supuestos.monto],
      ['Tasa anual (%)', supuestos.tasaAnual],
      ['Plazo del credito (meses)', supuestos.plazoMeses],
      ['Permanencia estimada (meses)', supuestos.mesSalida],
      ['Alquiler de referencia (Bs/mes)', supuestos.alquilerReferencia],
      ['Costos adicionales (Bs)', supuestos.costosAdicionales],
      [],
    ];

    const contenidoCsv =
      '\uFEFF' + [...filasSupuestos, encabezados, ...filas].map((fila) => fila.join(';')).join('\n');
    const archivoBlob = new Blob([contenidoCsv], { type: 'text/csv;charset=utf-8;' });
    const enlaceUrl = URL.createObjectURL(archivoBlob);
    const enlace = document.createElement('a');
    enlace.href = enlaceUrl;
    enlace.download = `plan_anticretico_mes_${mesSalida}.csv`;
    document.body.appendChild(enlace);
    enlace.click();
    document.body.removeChild(enlace);
    URL.revokeObjectURL(enlaceUrl);
  }

  espacio.motorFinanciero = {
    VALORES_INICIALES,
    ATAJOS_PERMANENCIA,
    formatearMoneda,
    formatearMonto,
    limitarRango,
    escaparHtml,
    calcularSimulacion,
    exportarCSV,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
