(function (espacio) {
  'use strict';

  const { formatearMonto } = espacio.motorFinanciero;
  const { obtenerIconoSvg } = espacio.iconos;
  const { atributoMontoRecortable } = espacio.gestorMontos;

  let contenedorTabla = null;
  let modoVista = 'anual';
  let seguimientoAutomatico = true;
  let consultaBusqueda = '';
  let ultimoCronograma = [];
  let ultimoMesSalida = 24;
  let ignorarScrollHasta = 0;
  let referencias = {};

  function calcularResumenAnual(cronograma) {
    const gruposPorAnio = {};
    cronograma.forEach((fila) => {
      const anio = Math.ceil(fila.mes / 12);
      if (!gruposPorAnio[anio]) {
        gruposPorAnio[anio] = {
          anio,
          mesInicio: fila.mes,
          mesFin: fila.mes,
          saldoInicial: fila.saldoInicial,
          totalCuotas: 0,
          totalInteres: 0,
          totalCapital: 0,
          saldoFinal: fila.saldoFinal,
        };
      }
      gruposPorAnio[anio].mesFin = fila.mes;
      gruposPorAnio[anio].totalCuotas += fila.cuota;
      gruposPorAnio[anio].totalInteres += fila.interes;
      gruposPorAnio[anio].totalCapital += fila.capitalAmortizado;
      gruposPorAnio[anio].saldoFinal = fila.saldoFinal;
    });
    return Object.values(gruposPorAnio);
  }

  function actualizarEstadoBotonSeguir() {
    if (!referencias.botonSeguir) return;
    referencias.botonSeguir.className = `h-8 px-2 sm:px-2.5 rounded-lg text-[12.5px] sm:text-[13px] font-bold border transition-all whitespace-nowrap inline-flex items-center gap-1 shrink-0 active:scale-95 ${
      seguimientoAutomatico
        ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
        : 'hover:bg-[var(--surface-hover)] text-[var(--text-muted)] border-[var(--border)]'
    }`;
    referencias.botonSeguir.innerHTML = `${obtenerIconoSvg('salida', 'w-3.5 h-3.5')}<span>Salida</span>`;
  }

  function esMesSalidaVisibleEnTabla() {
    const cajaDesplazamiento = referencias.cajaTabla;
    if (!cajaDesplazamiento) return false;
    const elementoObjetivo = cajaDesplazamiento.querySelector(`[data-fila-mes="${parseInt(ultimoMesSalida, 10)}"]`);
    if (!elementoObjetivo) return false;

    const encabezado = cajaDesplazamiento.querySelector('thead');
    const altoEncabezado = encabezado ? encabezado.getBoundingClientRect().height : 0;
    const rectCaja = cajaDesplazamiento.getBoundingClientRect();
    const rectElemento = elementoObjetivo.getBoundingClientRect();

    return rectElemento.bottom > rectCaja.top + altoEncabezado + 4 && rectElemento.top < rectCaja.bottom - 4;
  }

  function desplazarAlMesSalida() {
    if (!seguimientoAutomatico || modoVista !== 'mensual') return;
    const cajaDesplazamiento = referencias.cajaTabla;
    if (!cajaDesplazamiento) return;

    const elementoObjetivo = cajaDesplazamiento.querySelector(`[data-fila-mes="${parseInt(ultimoMesSalida, 10)}"]`);
    if (!elementoObjetivo) return;

    ignorarScrollHasta = Date.now() + 700;
    requestAnimationFrame(() => {
      const rectCaja = cajaDesplazamiento.getBoundingClientRect();
      const rectElemento = elementoObjetivo.getBoundingClientRect();
      const desplazamiento = rectElemento.top - rectCaja.top + cajaDesplazamiento.scrollTop;
      const destino = desplazamiento - cajaDesplazamiento.clientHeight / 2 + elementoObjetivo.clientHeight / 2;
      cajaDesplazamiento.scrollTo({ top: Math.max(0, destino), behavior: 'smooth' });
    });
  }

  function renderizarCuerpoTabla() {
    if (!referencias.cuerpoTabla) return;
    const mesObjetivo = parseInt(ultimoMesSalida, 10);

    referencias.subtitulo.textContent =
      modoVista === 'anual' ? 'Resumen condensado por año' : 'Detalle mensual (Sistema Francés)';
    referencias.encabezadoPeriodo.textContent = modoVista === 'anual' ? 'Año' : 'Mes';

    referencias.botonMensual.className = `px-2.5 py-1 rounded-md transition-all whitespace-nowrap active:scale-95 ${
      modoVista === 'mensual' ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-bold' : 'text-[var(--text-muted)]'
    }`;
    referencias.botonAnual.className = `px-2.5 py-1 rounded-md transition-all whitespace-nowrap active:scale-95 ${
      modoVista === 'anual' ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-bold' : 'text-[var(--text-muted)]'
    }`;

    referencias.controlesMensuales.classList.toggle('hidden', modoVista !== 'mensual');
    referencias.controlesMensuales.classList.toggle('flex', modoVista === 'mensual');

    actualizarEstadoBotonSeguir();

    if (modoVista === 'anual') {
      const resumenAnual = calcularResumenAnual(ultimoCronograma);
      const anioSalida = Math.ceil(mesObjetivo / 12);

      referencias.cuerpoTabla.innerHTML = resumenAnual
        .map((fila) => {
          const esAnioSalida = anioSalida === fila.anio;
          return `
            <tr
              class="border-b transition-colors hover:bg-[var(--surface-hover)]"
              style="border-color: var(--border); background: ${esAnioSalida ? 'var(--success-bg)' : 'transparent'}; font-weight: ${esAnioSalida ? 700 : 500}"
            >
              <td class="px-2.5 sm:px-3 py-2.5 tabular-nums">
                ${
                  esAnioSalida
                    ? `<div class="flex flex-wrap items-center gap-1.5">
                        <span class="font-extrabold">Año ${fila.anio}</span>
                        <span class="inline-flex items-center px-2 py-0.5 rounded text-[11px] sm:text-[12px] font-extrabold bg-emerald-600 text-white">
                          Salida
                        </span>
                      </div>`
                    : `<span class="font-semibold">Año ${fila.anio}</span>`
                }
              </td>
              <td class="hidden sm:table-cell px-3 py-2.5 tabular-nums whitespace-nowrap">${formatearMonto(fila.saldoInicial)}</td>
              <td ${atributoMontoRecortable(formatearMonto(fila.totalCuotas))} class="px-2 sm:px-3 py-2.5 tabular-nums font-bold whitespace-nowrap">${formatearMonto(fila.totalCuotas)}</td>
              <td class="sm:hidden px-2 py-2.5 tabular-nums leading-tight whitespace-nowrap">
                <div ${atributoMontoRecortable(formatearMonto(fila.totalInteres))} class="font-bold" style="color: var(--warning-text)">${formatearMonto(fila.totalInteres)}</div>
                <div ${atributoMontoRecortable(formatearMonto(fila.totalCapital))} class="font-bold mt-0.5" style="color: var(--info-text)">${formatearMonto(fila.totalCapital)}</div>
              </td>
              <td class="hidden sm:table-cell px-3 py-2.5 tabular-nums font-semibold whitespace-nowrap" style="color: var(--warning-text)">
                ${formatearMonto(fila.totalInteres)}
              </td>
              <td class="hidden sm:table-cell px-3 py-2.5 tabular-nums font-semibold whitespace-nowrap" style="color: var(--info-text)">
                ${formatearMonto(fila.totalCapital)}
              </td>
              <td ${atributoMontoRecortable(formatearMonto(fila.saldoFinal))} class="px-2.5 sm:px-3 py-2.5 tabular-nums font-bold whitespace-nowrap text-right sm:text-left">${formatearMonto(fila.saldoFinal)}</td>
            </tr>
          `;
        })
        .join('');
    } else {
      let filasFiltradas = ultimoCronograma;
      if (consultaBusqueda.trim()) {
        const numeroMes = parseInt(consultaBusqueda, 10);
        if (!Number.isNaN(numeroMes)) {
          filasFiltradas = ultimoCronograma.filter((fila) => fila.mes === numeroMes);
        }
      }

      referencias.cuerpoTabla.innerHTML = filasFiltradas
        .map((fila) => {
          const esMesSalida = fila.mes === mesObjetivo;
          return `
            <tr
              data-fila-mes="${fila.mes}"
              class="border-b transition-colors hover:bg-[var(--surface-hover)]"
              style="border-color: var(--border); background: ${esMesSalida ? 'var(--success-bg)' : 'transparent'}; font-weight: ${esMesSalida ? 700 : 500}"
            >
              <td class="px-2.5 sm:px-3 py-2 tabular-nums">
                ${
                  esMesSalida
                    ? `<div class="flex flex-wrap items-center gap-1.5">
                        <span class="font-extrabold">Mes ${fila.mes}</span>
                        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] sm:text-[12px] font-extrabold bg-emerald-600 text-white">
                          ${obtenerIconoSvg('salida', 'w-3 h-3')}
                          Salida
                        </span>
                      </div>`
                    : `<span class="font-semibold">Mes ${fila.mes}</span>`
                }
              </td>
              <td class="hidden sm:table-cell px-3 py-2 tabular-nums whitespace-nowrap">${formatearMonto(fila.saldoInicial)}</td>
              <td ${atributoMontoRecortable(formatearMonto(fila.cuota))} class="px-2 sm:px-3 py-2 tabular-nums font-semibold whitespace-nowrap">${formatearMonto(fila.cuota)}</td>
              <td class="sm:hidden px-2 py-2 tabular-nums leading-tight whitespace-nowrap">
                <div ${atributoMontoRecortable(formatearMonto(fila.interes))} class="font-bold" style="color: var(--warning-text)">${formatearMonto(fila.interes)}</div>
                <div ${atributoMontoRecortable(formatearMonto(fila.capitalAmortizado))} class="font-bold mt-0.5" style="color: var(--info-text)">${formatearMonto(fila.capitalAmortizado)}</div>
              </td>
              <td class="hidden sm:table-cell px-3 py-2 tabular-nums font-semibold whitespace-nowrap" style="color: var(--warning-text)">
                ${formatearMonto(fila.interes)}
              </td>
              <td class="hidden sm:table-cell px-3 py-2 tabular-nums font-semibold whitespace-nowrap" style="color: var(--info-text)">
                ${formatearMonto(fila.capitalAmortizado)}
              </td>
              <td ${atributoMontoRecortable(formatearMonto(fila.saldoFinal))} class="px-2.5 sm:px-3 py-2 tabular-nums font-bold whitespace-nowrap text-right sm:text-left">${formatearMonto(fila.saldoFinal)}</td>
            </tr>
          `;
        })
        .join('');

      desplazarAlMesSalida();
    }
  }

  /**
   * Inicializa el contenedor de la tabla de amortización y sus controles.
   */
  function inicializarTablaAmortizacion(contenedor) {
    contenedorTabla = contenedor;
    contenedor.innerHTML = `
      <section class="panel-tarjeta overflow-hidden">
        <div class="p-3 sm:p-3.5 border-b flex flex-wrap items-center justify-between gap-2.5" style="border-color: var(--border)">
          <div class="flex items-center gap-2 min-w-0">
            ${obtenerIconoSvg('tabla', 'w-5 h-5', 'color: var(--accent)')}
            <div class="min-w-0">
              <h3 class="text-[16px] sm:text-[17px] font-extrabold leading-tight truncate">Cronograma de Pagos</h3>
              <p id="subtitulo-tabla" class="text-[12.5px] font-medium truncate" style="color: var(--text-subtle)">
                Resumen condensado por año
              </p>
            </div>
          </div>

          <div class="flex items-center flex-nowrap gap-1.5 sm:gap-2 ml-auto shrink-0 max-w-full overflow-x-auto barra-desplazamiento">
            <div id="controles-vista-mensual" class="hidden items-center flex-nowrap gap-1.5 shrink-0">
              <input
                type="number"
                inputmode="numeric"
                id="busqueda-mes-tabla"
                placeholder="Mes..."
                value=""
                class="w-16 sm:w-20 h-8 px-2 rounded-lg text-[13px] sm:text-[13.5px] font-semibold outline-none border focus:ring-1 shrink-0"
                style="background: var(--surface-2); border-color: var(--border); color: var(--text); --tw-ring-color: var(--accent)"
              />

              <button type="button" id="boton-seguir-salida" title="Ir al mes de salida"></button>
            </div>

            <div class="flex items-center flex-nowrap rounded-lg border p-0.5 text-[12.5px] sm:text-[13px] font-bold shrink-0" style="background: var(--surface-2); border-color: var(--border)">
              <button type="button" id="boton-vista-mensual">Mensual</button>
              <button type="button" id="boton-vista-anual">Anual</button>
            </div>
          </div>
        </div>

        <div id="caja-desplazamiento-tabla" class="w-full overflow-x-auto barra-desplazamiento" style="max-height: 380px">
          <table class="w-full text-left border-collapse text-[13px] sm:text-[14px] sm:min-w-[680px]">
            <thead
              class="sticky top-0 z-10 text-[11.5px] sm:text-[12px] font-bold uppercase tracking-wider"
              style="background: var(--surface-2); color: var(--text-subtle)"
            >
              <tr>
                <th id="encabezado-periodo" class="px-2.5 sm:px-3 py-2.5">Año</th>
                <th class="hidden sm:table-cell px-3 py-2.5">Saldo Inicial</th>
                <th class="px-2 sm:px-3 py-2.5">
                  <span class="sm:hidden">Cuota</span>
                  <span class="hidden sm:inline">Cuota Pagada</span>
                </th>
                <th class="sm:hidden px-2 py-2">
                  <div class="leading-tight">
                    <div style="color: var(--warning-text)">Interés</div>
                    <div style="color: var(--info-text)">Capital</div>
                  </div>
                </th>
                <th class="hidden sm:table-cell px-3 py-2.5">Interés (Costo)</th>
                <th class="hidden sm:table-cell px-3 py-2.5">Capital Amortizado</th>
                <th class="px-2.5 sm:px-3 py-2.5 text-right sm:text-left">
                  <span class="sm:hidden">Saldo</span>
                  <span class="hidden sm:inline">Saldo Deudor</span>
                </th>
              </tr>
            </thead>
            <tbody id="cuerpo-tabla-amortizacion"></tbody>
          </table>
        </div>
      </section>
    `;

    referencias = {
      subtitulo: contenedor.querySelector('#subtitulo-tabla'),
      encabezadoPeriodo: contenedor.querySelector('#encabezado-periodo'),
      botonMensual: contenedor.querySelector('#boton-vista-mensual'),
      botonAnual: contenedor.querySelector('#boton-vista-anual'),
      controlesMensuales: contenedor.querySelector('#controles-vista-mensual'),
      entradaBusqueda: contenedor.querySelector('#busqueda-mes-tabla'),
      botonSeguir: contenedor.querySelector('#boton-seguir-salida'),
      cajaTabla: contenedor.querySelector('#caja-desplazamiento-tabla'),
      cuerpoTabla: contenedor.querySelector('#cuerpo-tabla-amortizacion'),
    };

    referencias.botonMensual.addEventListener('click', () => {
      modoVista = 'mensual';
      renderizarCuerpoTabla();
    });

    referencias.botonAnual.addEventListener('click', () => {
      modoVista = 'anual';
      renderizarCuerpoTabla();
    });

    referencias.entradaBusqueda.addEventListener('input', (evento) => {
      consultaBusqueda = evento.target.value;
      renderizarCuerpoTabla();
    });

    referencias.botonSeguir.addEventListener('click', () => {
      seguimientoAutomatico = !seguimientoAutomatico;
      actualizarEstadoBotonSeguir();
      if (seguimientoAutomatico) {
        desplazarAlMesSalida();
      }
    });

    referencias.cajaTabla.addEventListener('scroll', () => {
      if (modoVista !== 'mensual' || !seguimientoAutomatico) return;
      if (Date.now() < ignorarScrollHasta) return;
      if (!esMesSalidaVisibleEnTabla()) {
        seguimientoAutomatico = false;
        actualizarEstadoBotonSeguir();
      }
    });
  }

  /**
   * Actualiza los datos mostrados en la tabla de amortización.
   */
  function actualizarTablaAmortizacion(cronograma, mesSalida) {
    if (!contenedorTabla) return;
    ultimoCronograma = cronograma;
    ultimoMesSalida = mesSalida;
    renderizarCuerpoTabla();
  }

  espacio.tablaAmortizacion = {
    inicializarTablaAmortizacion,
    actualizarTablaAmortizacion,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
