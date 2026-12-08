(function (espacio) {
  'use strict';

  const { VALORES_INICIALES, calcularSimulacion, exportarCSV, formatearMoneda } = espacio.motorFinanciero;
  const { inicializarTooltipMontos } = espacio.gestorMontos;
  const {
    guardarConfiguracionLocal,
    cargarConfiguracionLocal,
    cargarConfiguracionBaseArchivo,
    descargarConfiguracionYaml,
    leerArchivoConfiguracionYaml,
  } = espacio.gestorYaml;
  const { inicializarTema, aplicarTema, alternarTema } = espacio.gestorTema;
  const { inicializarBarraLateral, sincronizarBarraLateral, alternarBarraLateralMovil } = espacio.barraLateral;
  const { inicializarBarraSuperior, actualizarBarraSuperior } = espacio.barraSuperior;
  const { renderizarTarjetaDecision } = espacio.tarjetaDecision;
  const { renderizarComparativaCostos } = espacio.comparativaCostos;
  const { renderizarTarjetaIndicador } = espacio.tarjetaIndicador;
  const { renderizarLiquidacionContable } = espacio.liquidacionContable;
  const { inicializarTablaAmortizacion, actualizarTablaAmortizacion } = espacio.tablaAmortizacion;
  const { inicializarPaginaAnalisis, actualizarPaginaAnalisis } = espacio.paginaAnalisis;
  const { inicializarModalGuia, mostrarModalGuia } = espacio.modalGuia;

  const estado = {
    ...VALORES_INICIALES,
    ingresoMensual: 0,
    escenariosGuardados: [],
    vistaActiva: 'decision',
    temaActual: 'dark',
  };

  let resultadoActual = null;
  let referenciasDom = {};

  function construirEscenarioActual() {
    return {
      id: 'actual',
      nombre: 'Escenario actual',
      monto: estado.monto,
      tasaAnual: estado.tasaAnual,
      plazoMeses: estado.plazoMeses,
      mesSalida: estado.mesSalida,
      cuotaMensual: resultadoActual.cuotaMensual,
      ahorroTotal: resultadoActual.datosSalida.ahorroTotal,
      recuperado: resultadoActual.datosSalida.recuperado,
    };
  }

  function aplicarConfiguracion(configuracion) {
    if (!configuracion) return;
    Object.assign(estado, configuracion);
    estado.temaActual = aplicarTema(configuracion.temaActual);
  }

  function actualizarAplicacion() {
    if (Number(estado.mesSalida) > Number(estado.plazoMeses)) {
      estado.mesSalida = Number(estado.plazoMeses);
    }

    guardarConfiguracionLocal(estado);

    resultadoActual = calcularSimulacion(
      estado.monto,
      estado.tasaAnual,
      estado.plazoMeses,
      estado.mesSalida,
      estado.alquilerReferencia,
      estado.costosAdicionales
    );

    const { cuotaMensual, cronograma, datosSalida } = resultadoActual;

    sincronizarBarraLateral(estado);
    actualizarBarraSuperior(estado.vistaActiva, estado.temaActual);

    const esVistaDecision = estado.vistaActiva === 'decision';
    referenciasDom.vistaDecision.classList.toggle('hidden', !esVistaDecision);
    referenciasDom.vistaAnalisis.classList.toggle('hidden', esVistaDecision);

    if (esVistaDecision) {
      referenciasDom.resumenImpresion.innerHTML = `
        <h1 class="font-bold text-base">Simulador Anticrético — Supuestos del escenario</h1>
        <p>Monto: ${formatearMoneda(estado.monto)} · Tasa: ${estado.tasaAnual}% anual · Crédito: ${estado.plazoMeses} meses · Permanencia: ${estado.mesSalida} meses</p>
        <p>Alquiler de referencia: ${formatearMoneda(estado.alquilerReferencia)}/mes · Costos adicionales: ${formatearMoneda(estado.costosAdicionales)}</p>
      `;

      referenciasDom.filaDecision.innerHTML = `
        <div class="lg:col-span-7 h-full">
          ${renderizarTarjetaDecision(
            datosSalida,
            estado.mesSalida,
            estado.plazoMeses,
            estado.alquilerReferencia,
            cuotaMensual
          )}
        </div>
        <div class="lg:col-span-5 h-full">
          ${renderizarComparativaCostos(datosSalida, estado.mesSalida)}
        </div>
      `;

      referenciasDom.filaIndicadores.innerHTML = [
        renderizarTarjetaIndicador({
          icono: 'casa',
          etiqueta: 'Ahorro / sobrecosto mensual',
          valor: `${datosSalida.ahorroMensual >= 0 ? '+' : '−'}${formatearMoneda(Math.abs(datosSalida.ahorroMensual))}/mes`,
          pista: 'Comparado con el alquiler de referencia',
          tipoColor: datosSalida.ahorroMensual >= 0 ? 'informativo' : 'advertencia',
        }),
        renderizarTarjetaIndicador({
          icono: 'tarjeta',
          etiqueta: 'Cuota Mensual Banco',
          valor: formatearMoneda(cuotaMensual),
          pista: `Pago obligatorio durante ${estado.mesSalida} meses`,
          tipoColor: 'predeterminado',
        }),
        renderizarTarjetaIndicador({
          icono: 'costo',
          etiqueta: 'Costo total anticrético',
          valor: formatearMoneda(datosSalida.costoTotalAnticretico),
          pista: 'Intereses más costos adicionales; no recuperable',
          tipoColor: 'advertencia',
        }),
      ].join('');

      referenciasDom.contenedorLiquidacion.innerHTML = renderizarLiquidacionContable(
        datosSalida,
        estado.monto,
        estado.mesSalida
      );

      actualizarTablaAmortizacion(cronograma, estado.mesSalida);
    } else {
      actualizarPaginaAnalisis({
        ingresoMensual: estado.ingresoMensual,
        cuotaMensual,
        escenarioActual: construirEscenarioActual(),
        escenariosGuardados: estado.escenariosGuardados,
      });
    }
  }

  function manejarCambioParametro(clave, valor) {
    estado[clave] = valor;
    actualizarAplicacion();
  }

  function manejarRestablecer() {
    Object.assign(estado, VALORES_INICIALES);
    actualizarAplicacion();
  }

  function manejarExportarCsv() {
    if (!resultadoActual) return;
    exportarCSV(resultadoActual.cronograma, estado.mesSalida, {
      monto: estado.monto,
      tasaAnual: estado.tasaAnual,
      plazoMeses: estado.plazoMeses,
      mesSalida: estado.mesSalida,
      alquilerReferencia: estado.alquilerReferencia,
      costosAdicionales: estado.costosAdicionales,
    });
  }

  function manejarGuardarEscenario() {
    if (estado.escenariosGuardados.length >= 3 || !resultadoActual) return;
    const escenarioActual = construirEscenarioActual();
    estado.escenariosGuardados = [
      ...estado.escenariosGuardados,
      {
        ...escenarioActual,
        id: `escenario-${Date.now()}`,
        nombre: `Alternativa ${estado.escenariosGuardados.length + 1}`,
      },
    ];
    actualizarAplicacion();
  }

  function manejarQuitarEscenario(idEscenario) {
    estado.escenariosGuardados = estado.escenariosGuardados.filter(
      (escenario) => escenario.id !== idEscenario
    );
    actualizarAplicacion();
  }

  async function manejarImportarYaml(archivo) {
    try {
      const configuracionImportada = await leerArchivoConfiguracionYaml(archivo);
      aplicarConfiguracion(configuracionImportada);
      actualizarAplicacion();
    } catch (_) {
      window.alert('No se pudo leer el archivo YAML seleccionado.');
    }
  }

  function iniciarAplicacion() {
    const configGuardada = cargarConfiguracionLocal();
    if (configGuardada) {
      aplicarConfiguracion(configGuardada);
    } else {
      estado.temaActual = inicializarTema();
    }

    const raiz = document.getElementById('raiz');
    raiz.innerHTML = `
      <div class="min-h-screen flex flex-col lg:flex-row relative">
        <div id="contenedor-barra-lateral"></div>

        <div class="contenedor-principal flex-1 min-w-0 transition-all duration-200 lg:ml-[340px] flex flex-col pb-8 sm:pb-6">
          <div id="contenedor-barra-superior"></div>

          <div id="vista-decision">
            <main class="p-3 sm:p-4 lg:p-5 max-w-[1160px] w-full mx-auto space-y-3.5">
              <section id="resumen-impresion" class="hidden print:block border-b pb-3 text-sm" style="border-color: #ddd"></section>
              <div id="fila-decision" class="grid grid-cols-1 lg:grid-cols-12 gap-3.5"></div>
              <div id="fila-indicadores" class="grid grid-cols-1 sm:grid-cols-3 gap-3"></div>
              <div id="contenedor-liquidacion"></div>
              <div id="contenedor-tabla-amortizacion"></div>
            </main>
          </div>

          <div id="vista-analisis" class="hidden"></div>
        </div>

        <div id="contenedor-modal-guia"></div>
      </div>
    `;

    referenciasDom = {
      barraLateral: document.getElementById('contenedor-barra-lateral'),
      barraSuperior: document.getElementById('contenedor-barra-superior'),
      vistaDecision: document.getElementById('vista-decision'),
      vistaAnalisis: document.getElementById('vista-analisis'),
      resumenImpresion: document.getElementById('resumen-impresion'),
      filaDecision: document.getElementById('fila-decision'),
      filaIndicadores: document.getElementById('fila-indicadores'),
      contenedorLiquidacion: document.getElementById('contenedor-liquidacion'),
      contenedorTabla: document.getElementById('contenedor-tabla-amortizacion'),
      contenedorModalGuia: document.getElementById('contenedor-modal-guia'),
    };

    inicializarBarraLateral(
      referenciasDom.barraLateral,
      estado,
      manejarCambioParametro,
      manejarRestablecer
    );

    inicializarBarraSuperior(referenciasDom.barraSuperior, {
      alAbrirMenuMovil: () => alternarBarraLateralMovil(true),
      alExportarCsv: manejarExportarCsv,
      alExportarYaml: () => descargarConfiguracionYaml(estado),
      alImportarYaml: manejarImportarYaml,
      alAbrirGuia: () => mostrarModalGuia(true),
      alAlternarTema: () => {
        estado.temaActual = alternarTema();
        guardarConfiguracionLocal(estado);
        actualizarBarraSuperior(estado.vistaActiva, estado.temaActual);
      },
      alCambiarVista: (nuevaVista) => {
        estado.vistaActiva = nuevaVista;
        actualizarAplicacion();
      },
    });

    inicializarTablaAmortizacion(referenciasDom.contenedorTabla);

    inicializarPaginaAnalisis(referenciasDom.vistaAnalisis, {
      alCambiarIngreso: (nuevoIngreso) => {
        estado.ingresoMensual = nuevoIngreso;
        actualizarAplicacion();
      },
      alGuardarEscenario: manejarGuardarEscenario,
      alQuitarEscenario: manejarQuitarEscenario,
    });

    inicializarModalGuia(referenciasDom.contenedorModalGuia);
    inicializarTooltipMontos();

    actualizarAplicacion();

    if (!configGuardada) {
      cargarConfiguracionBaseArchivo().then((configBase) => {
        if (configBase) {
          aplicarConfiguracion(configBase);
          actualizarAplicacion();
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', iniciarAplicacion);
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
