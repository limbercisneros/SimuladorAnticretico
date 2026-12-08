(function (espacio) {
  'use strict';

  const { formatearMonto } = espacio.motorFinanciero;

  let contenedorTabla = null;
  let modoVista = 'anual';
  let seguimientoAutomatico = true;
  let consultaBusqueda = '';
  let ultimoCronograma = [];
  let ultimoMesSalida = 24;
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

  function desplazarAlMesSalida() {
    if (!seguimientoAutomatico || modoVista !== 'mensual') return;
    const cajaActiva =
      referencias.cajaTabla && referencias.cajaTabla.offsetParent !== null
        ? referencias.cajaTabla
        : referencias.listaTarjetas;
    if (!cajaActiva || cajaActiva.offsetParent === null) return;

    const elementoObjetivo = cajaActiva.querySelector(`[data-fila-mes="${parseInt(ultimoMesSalida, 10)}"]`);
    if (!elementoObjetivo) return;

    requestAnimationFrame(() => {
      const rectCaja = cajaActiva.getBoundingClientRect();
      const rectElemento = elementoObjetivo.getBoundingClientRect();
      const desplazamiento = rectElemento.top - rectCaja.top + cajaActiva.scrollTop;
      const destino = desplazamiento - cajaActiva.clientHeight / 2 + elementoObjetivo.clientHeight / 2;
      cajaActiva.scrollTo({ top: Math.max(0, destino), behavior: 'smooth' });
    });
  }

  function renderizarCuerpoTabla() {
    if (!referencias.cuerpoTabla || !referencias.listaTarjetas) return;
    const mesObjetivo = parseInt(ultimoMesSalida, 10);

    referencias.subtitulo.textContent =
      modoVista === 'anual' ? 'Resumen condensado por año' : 'Detalle mensual (Sistema Francés)';
    referencias.encabezadoPeriodo.textContent = modoVista === 'anual' ? 'Año' : 'Mes';

    referencias.botonMensual.className = `px-2.5 sm:px-2 py-1.5 sm:py-1 rounded-md transition-all active:scale-95 ${
      modoVista === 'mensual' ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-bold' : 'text-[var(--text-muted)]'
    }`;
    referencias.botonAnual.className = `px-2.5 sm:px-2 py-1.5 sm:py-1 rounded-md transition-all active:scale-95 ${
      modoVista === 'anual' ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-bold' : 'text-[var(--text-muted)]'
    }`;

    referencias.controlesMensuales.classList.toggle('hidden', modoVista !== 'mensual');
    referencias.controlesMensuales.classList.toggle('flex', modoVista === 'mensual');

    referencias.botonSeguir.className = `h-8 sm:h-7 px-2.5 sm:px-2 rounded-lg text-[10.5px] font-bold border transition-all active:scale-95 ${
      seguimientoAutomatico
        ? 'bg-[var(--accent)] text-[var(--accent-contrast)] border-[var(--accent)]'
        : 'hover:bg-[var(--surface-hover)] text-[var(--text-muted)] border-[var(--border)]'
    }`;
    referencias.iconoSeguir.className = `fa-solid ${seguimientoAutomatico ? 'fa-crosshairs' : 'fa-circle'} text-[8px] mr-1`;

    if (modoVista === 'anual') {
      const resumenAnual = calcularResumenAnual(ultimoCronograma);
      const anioSalida = Math.ceil(mesObjetivo / 12);

      referencias.cuerpoTabla.innerHTML = resumenAnual
        .map((fila) => {
          const esAnioSalida = anioSalida === fila.anio;
          return `
            <tr
              class="border-b transition-colors hover:bg-[var(--surface-hover)]"
              style="border-color: var(--border); background: ${esAnioSalida ? 'var(--success-bg)' : 'transparent'}; font-weight: ${esAnioSalida ? 700 : 400}"
            >
              <td class="px-2.5 sm:px-3 py-2 tabular-nums">
                ${
                  esAnioSalida
                    ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] sm:text-[9.5px] font-extrabold bg-emerald-600 text-white">
                        Año ${fila.anio} (Salida en m${ultimoMesSalida})
                      </span>`
                    : `Año ${fila.anio} (m${fila.mesInicio} - m${fila.mesFin})`
                }
              </td>
              <td class="px-2.5 sm:px-3 py-2 tabular-nums">${formatearMonto(fila.saldoInicial)}</td>
              <td class="px-2.5 sm:px-3 py-2 tabular-nums font-semibold">${formatearMonto(fila.totalCuotas)}</td>
              <td class="px-2.5 sm:px-3 py-2 tabular-nums font-medium" style="color: var(--warning-text)">
                ${formatearMonto(fila.totalInteres)}
              </td>
              <td class="px-2.5 sm:px-3 py-2 tabular-nums font-medium" style="color: var(--info-text)">
                ${formatearMonto(fila.totalCapital)}
              </td>
              <td class="px-2.5 sm:px-3 py-2 tabular-nums font-bold">${formatearMonto(fila.saldoFinal)}</td>
            </tr>
          `;
        })
        .join('');

      referencias.listaTarjetas.innerHTML = resumenAnual
        .map((fila) => {
          const esAnioSalida = anioSalida === fila.anio;
          return `
            <article
              class="p-3 border-b space-y-2"
              style="border-color: var(--border); background: ${esAnioSalida ? 'var(--success-bg)' : 'transparent'}"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11.5px] font-bold">
                  ${
                    esAnioSalida
                      ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-emerald-600 text-white">Año ${fila.anio} (Salida m${ultimoMesSalida})</span>`
                      : `Año ${fila.anio} (m${fila.mesInicio} - m${fila.mesFin})`
                  }
                </span>
                <span class="text-[11px] font-bold tabular-nums">Saldo: ${formatearMonto(fila.saldoFinal)}</span>
              </div>
              <div class="grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px]">
                <div class="flex justify-between gap-1"><span style="color: var(--text-subtle)">Cuotas:</span><strong class="tabular-nums">${formatearMonto(fila.totalCuotas)}</strong></div>
                <div class="flex justify-between gap-1"><span style="color: var(--text-subtle)">Inicial:</span><span class="tabular-nums">${formatearMonto(fila.saldoInicial)}</span></div>
                <div class="flex justify-between gap-1"><span style="color: var(--text-subtle)">Interés:</span><span class="tabular-nums font-semibold" style="color: var(--warning-text)">${formatearMonto(fila.totalInteres)}</span></div>
                <div class="flex justify-between gap-1"><span style="color: var(--text-subtle)">Capital:</span><span class="tabular-nums font-semibold" style="color: var(--info-text)">${formatearMonto(fila.totalCapital)}</span></div>
              </div>
            </article>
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
              style="border-color: var(--border); background: ${esMesSalida ? 'var(--success-bg)' : 'transparent'}; font-weight: ${esMesSalida ? 700 : 400}"
            >
              <td class="px-2.5 sm:px-3 py-1.5 tabular-nums">
                ${
                  esMesSalida
                    ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] sm:text-[9.5px] font-extrabold bg-emerald-600 text-white">
                        <i class="fa-solid fa-door-open text-[8px]"></i>
                        Mes ${fila.mes} (Salida)
                      </span>`
                    : `Mes ${fila.mes}`
                }
              </td>
              <td class="px-2.5 sm:px-3 py-1.5 tabular-nums">${formatearMonto(fila.saldoInicial)}</td>
              <td class="px-2.5 sm:px-3 py-1.5 tabular-nums">${formatearMonto(fila.cuota)}</td>
              <td class="px-2.5 sm:px-3 py-1.5 tabular-nums font-medium" style="color: var(--warning-text)">
                ${formatearMonto(fila.interes)}
              </td>
              <td class="px-2.5 sm:px-3 py-1.5 tabular-nums font-medium" style="color: var(--info-text)">
                ${formatearMonto(fila.capitalAmortizado)}
              </td>
              <td class="px-2.5 sm:px-3 py-1.5 tabular-nums font-semibold">${formatearMonto(fila.saldoFinal)}</td>
            </tr>
          `;
        })
        .join('');

      referencias.listaTarjetas.innerHTML = filasFiltradas
        .map((fila) => {
          const esMesSalida = fila.mes === mesObjetivo;
          return `
            <article
              data-fila-mes="${fila.mes}"
              class="p-3 border-b space-y-2"
              style="border-color: var(--border); background: ${esMesSalida ? 'var(--success-bg)' : 'transparent'}"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-[11.5px] font-bold">
                  ${
                    esMesSalida
                      ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-extrabold bg-emerald-600 text-white"><i class="fa-solid fa-door-open text-[8px]"></i> Mes ${fila.mes} (Salida)</span>`
                      : `Mes ${fila.mes}`
                  }
                </span>
                <span class="text-[11px] font-bold tabular-nums">Saldo: ${formatearMonto(fila.saldoFinal)}</span>
              </div>
              <div class="grid grid-cols-2 gap-x-3 gap-y-1 text-[10.5px]">
                <div class="flex justify-between gap-1"><span style="color: var(--text-subtle)">Cuota:</span><strong class="tabular-nums">${formatearMonto(fila.cuota)}</strong></div>
                <div class="flex justify-between gap-1"><span style="color: var(--text-subtle)">Inicial:</span><span class="tabular-nums">${formatearMonto(fila.saldoInicial)}</span></div>
                <div class="flex justify-between gap-1"><span style="color: var(--text-subtle)">Interés:</span><span class="tabular-nums font-semibold" style="color: var(--warning-text)">${formatearMonto(fila.interes)}</span></div>
                <div class="flex justify-between gap-1"><span style="color: var(--text-subtle)">Capital:</span><span class="tabular-nums font-semibold" style="color: var(--info-text)">${formatearMonto(fila.capitalAmortizado)}</span></div>
              </div>
            </article>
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
        <div class="p-3 border-b flex flex-wrap items-center justify-between gap-2" style="border-color: var(--border)">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-6 h-6 rounded-lg grid place-items-center text-[10px] shrink-0" style="background: var(--accent-soft); color: var(--accent)">
              <i class="fa-solid fa-table-list"></i>
            </span>
            <div class="min-w-0">
              <h3 class="text-[12px] sm:text-[12.5px] font-bold leading-tight truncate">Cronograma de Pagos</h3>
              <p id="subtitulo-tabla" class="text-[9.5px] truncate" style="color: var(--text-subtle)">
                Resumen condensado por año
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-end">
            <div class="flex items-center rounded-lg border p-0.5 text-[10.5px] font-semibold" style="background: var(--surface-2); border-color: var(--border)">
              <button type="button" id="boton-vista-mensual">Mensual</button>
              <button type="button" id="boton-vista-anual">Anual</button>
            </div>

            <div id="controles-vista-mensual" class="hidden items-center gap-1.5">
              <input
                type="number"
                inputmode="numeric"
                id="busqueda-mes-tabla"
                placeholder="Mes..."
                value=""
                class="w-16 sm:w-20 h-8 sm:h-7 px-2 sm:px-1.5 rounded-lg text-[11px] sm:text-[10.5px] font-medium outline-none border focus:ring-1"
                style="background: var(--surface-2); border-color: var(--border); color: var(--text); --tw-ring-color: var(--accent)"
              />

              <button type="button" id="boton-seguir-salida">
                <i id="icono-seguir-salida" class="fa-solid fa-crosshairs text-[8px] mr-1"></i>
                Seguir salida
              </button>
            </div>
          </div>
        </div>

        <div id="lista-tarjetas-amortizacion" class="sm:hidden overflow-y-auto barra-desplazamiento" style="max-height: 360px"></div>

        <div id="caja-desplazamiento-tabla" class="hidden sm:block w-full overflow-x-auto barra-desplazamiento" style="max-height: 320px">
          <table class="w-full text-left border-collapse text-[10.5px] sm:text-[11px] min-w-[560px]">
            <thead
              class="sticky top-0 z-10 text-[9px] sm:text-[9.5px] font-bold uppercase tracking-wider"
              style="background: var(--surface-2); color: var(--text-subtle)"
            >
              <tr>
                <th id="encabezado-periodo" class="px-2.5 sm:px-3 py-2">Año</th>
                <th class="px-2.5 sm:px-3 py-2">Saldo Inicial</th>
                <th class="px-2.5 sm:px-3 py-2">Cuota Pagada</th>
                <th class="px-2.5 sm:px-3 py-2">Interés (Costo)</th>
                <th class="px-2.5 sm:px-3 py-2">Capital Amortizado</th>
                <th class="px-2.5 sm:px-3 py-2">Saldo Deudor</th>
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
      iconoSeguir: contenedor.querySelector('#icono-seguir-salida'),
      listaTarjetas: contenedor.querySelector('#lista-tarjetas-amortizacion'),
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
      renderizarCuerpoTabla();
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
