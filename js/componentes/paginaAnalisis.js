(function (espacio) {
  'use strict';

  const { formatearMoneda, escaparHtml } = espacio.motorFinanciero;
  const { obtenerIconoSvg } = espacio.iconos;
  const { atributoMontoRecortable } = espacio.gestorMontos;

  let contenedorAnalisis = null;
  let referencias = {};

  const CIRCUNFERENCIA_ANILLO = 2 * Math.PI * 10;

  function obtenerEstadoCapacidad(proporcionCuota) {
    if (proporcionCuota === null) {
      return {
        etiqueta: 'Ingresa tus ingresos',
        color: 'var(--text-subtle)',
        arcoColor: 'var(--bg-track)',
        nota: 'Necesitamos este dato para evaluar la cuota.',
      };
    }
    if (proporcionCuota <= 30) {
      return {
        etiqueta: 'Cuota dentro de referencia',
        color: 'var(--success-text)',
        arcoColor: 'var(--success)',
        nota: 'La cuota usa hasta 30% de tus ingresos mensuales.',
      };
    }
    if (proporcionCuota <= 40) {
      return {
        etiqueta: 'Cuota exige atención',
        color: 'var(--warning-text)',
        arcoColor: 'var(--warning)',
        nota: 'La cuota representa entre 30% y 40% de tus ingresos.',
      };
    }
    return {
      etiqueta: 'Cuota de alta presión',
      color: 'var(--danger-text)',
      arcoColor: 'var(--danger)',
      nota: 'La cuota supera 40% de tus ingresos; revisa el plazo o el monto.',
    };
  }

  /**
   * Inicializa la vista de análisis de capacidad de pago y comparación de escenarios.
   */
  function inicializarPaginaAnalisis(contenedor, acciones) {
    contenedorAnalisis = contenedor;
    contenedor.innerHTML = `
      <main class="p-4 sm:p-6 max-w-[1120px] w-full mx-auto space-y-6">
        <section class="space-y-2.5">
          <div class="flex flex-wrap items-end justify-between gap-3 px-0.5">
            <div>
              <h1 class="text-[18px] font-semibold tracking-tight" style="color: var(--text-primary)">Capacidad de pago</h1>
              <p class="text-[13px] mt-0.5" style="color: var(--text-muted)">
                Evalúa si puedes sostener la <span class="font-medium" style="color: var(--text-secondary)">cuota completa</span>, no solo el costo financiero.
              </p>
            </div>
          </div>

          <div class="group-card overflow-hidden">
            <div class="group-row flex-wrap">
              <div>
                <p class="text-[13.5px] font-medium" style="color: var(--text-strong)">Ingreso mensual neto</p>
                <p class="text-[12px] mt-0.5" style="color: var(--text-muted)">Base para calcular el porcentaje comprometido por la cuota.</p>
              </div>
              <div class="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                <input
                  type="number"
                  inputmode="decimal"
                  id="entrada-ingreso-mensual"
                  min="0"
                  step="100"
                  value="0"
                  class="input-caja w-36 h-8 px-2.5 text-right text-[13px] tabular-nums"
                />
                <span class="text-[11.5px] font-medium" style="color: var(--text-subtle)">Bs/mes</span>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3" style="border-top: 1px solid var(--border-divider); background: var(--bg-group-solid)">
              <div class="p-4 min-w-0">
                <p class="text-[12px]" style="color: var(--text-muted)">Cuota mensual requerida</p>
                <p id="capacidad-cuota" class="mt-1 text-[22px] font-semibold tabular-nums whitespace-nowrap truncate" style="color: var(--text-primary)"></p>
              </div>
              <div class="p-4 min-w-0 sm:border-l" style="border-color: var(--border-divider)">
                <p class="text-[12px]" style="color: var(--text-muted)">Ingreso restante tras cuota</p>
                <p id="capacidad-restante" class="mt-1 text-[22px] font-semibold tabular-nums whitespace-nowrap truncate" style="color: var(--text-primary)"></p>
              </div>
              <div class="p-4 min-w-0 sm:border-l" style="border-color: var(--border-divider)">
                <p class="text-[12px]" style="color: var(--text-muted)">Estado</p>
                <p id="capacidad-estado" class="mt-1 text-[16px] font-semibold"></p>
              </div>
            </div>

            <div class="group-row flex-wrap" style="border-top: 1px solid var(--border-divider)">
              <div class="min-w-0 flex-1">
                <p class="text-[13px] font-medium" style="color: var(--text-strong)">Proporción de ingresos destinada a la cuota</p>
                <div class="h-1.5 mt-2.5 rounded-full overflow-hidden max-w-md" style="background: var(--bg-track)" aria-label="Porcentaje de ingreso destinado a la cuota">
                  <div id="capacidad-barra" class="h-full rounded-full transition-all duration-300"></div>
                </div>
                <p id="capacidad-nota" class="mt-1.5 text-[12px]" style="color: var(--text-muted)"></p>
              </div>
              <div class="flex items-center gap-2.5 shrink-0">
                <span id="capacidad-porcentaje" class="text-[13px] font-semibold tabular-nums"></span>
                <svg class="anillo-progreso w-7 h-7" viewBox="0 0 26 26" aria-hidden="true">
                  <circle class="anillo-pista" cx="13" cy="13" r="10"></circle>
                  <circle id="capacidad-anillo" class="anillo-arco" cx="13" cy="13" r="10" stroke-dasharray="${CIRCUNFERENCIA_ANILLO}" stroke-dashoffset="${CIRCUNFERENCIA_ANILLO}"></circle>
                </svg>
              </div>
            </div>
          </div>
        </section>

        <section id="seccion-escenarios" class="space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2.5 px-0.5">
            <div>
              <h2 class="text-[14px] font-semibold" style="color: var(--text-primary)">Comparación de escenarios</h2>
              <p class="text-[12px] mt-0.5" style="color: var(--text-muted)">
                Guarda hasta tres alternativas y compáralas con el escenario actual.
              </p>
            </div>
            <button
              type="button"
              id="boton-guardar-escenario"
              class="btn-primario w-full sm:w-auto h-8 px-3.5 inline-flex items-center justify-center gap-1.5"
            >
              ${obtenerIconoSvg('agregar', 'w-4 h-4')} Guardar escenario actual
            </button>
          </div>

          <div class="group-card overflow-hidden">
            <div id="lista-tarjetas-escenarios" class="md:hidden"></div>

            <div class="hidden md:block overflow-x-auto barra-desplazamiento">
              <table class="w-full min-w-[820px] text-left text-[13px]">
                <thead style="background: var(--bg-thead); color: var(--text-subtle); border-bottom: 1px solid var(--border-divider)" class="text-[10.5px] font-medium uppercase tracking-wider">
                  <tr>
                    <th class="px-4 py-2.5">Escenario</th>
                    <th class="px-4 py-2.5">Monto / tasa</th>
                    <th class="px-4 py-2.5">Permanencia</th>
                    <th class="px-4 py-2.5">Cuota</th>
                    <th class="px-4 py-2.5">Ahorro vs. alquiler</th>
                    <th class="px-4 py-2.5">Efectivo al salir</th>
                    <th class="px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody id="cuerpo-tabla-escenarios"></tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    `;

    referencias = {
      entradaIngreso: contenedor.querySelector('#entrada-ingreso-mensual'),
      cuota: contenedor.querySelector('#capacidad-cuota'),
      restante: contenedor.querySelector('#capacidad-restante'),
      estado: contenedor.querySelector('#capacidad-estado'),
      porcentaje: contenedor.querySelector('#capacidad-porcentaje'),
      barra: contenedor.querySelector('#capacidad-barra'),
      anillo: contenedor.querySelector('#capacidad-anillo'),
      nota: contenedor.querySelector('#capacidad-nota'),
      botonGuardar: contenedor.querySelector('#boton-guardar-escenario'),
      seccionEscenarios: contenedor.querySelector('#seccion-escenarios'),
      listaEscenariosMovil: contenedor.querySelector('#lista-tarjetas-escenarios'),
      cuerpoEscenarios: contenedor.querySelector('#cuerpo-tabla-escenarios'),
    };

    referencias.entradaIngreso.addEventListener('input', (evento) => {
      const ingreso = Math.max(0, parseFloat(evento.target.value) || 0);
      acciones.alCambiarIngreso(ingreso);
    });

    referencias.botonGuardar.addEventListener('click', acciones.alGuardarEscenario);

    referencias.seccionEscenarios.addEventListener('click', (evento) => {
      const botonQuitar = evento.target.closest('[data-quitar-escenario]');
      if (botonQuitar) {
        acciones.alQuitarEscenario(botonQuitar.dataset.quitarEscenario);
      }
    });
  }

  /**
   * Actualiza los indicadores de capacidad de pago y la tabla de escenarios guardados.
   */
  function actualizarPaginaAnalisis({ ingresoMensual, cuotaMensual, escenarioActual, escenariosGuardados }) {
    if (!contenedorAnalisis) return;

    if (document.activeElement !== referencias.entradaIngreso) {
      referencias.entradaIngreso.value = String(ingresoMensual);
    }

    const proporcionCuota = ingresoMensual > 0 ? (cuotaMensual / ingresoMensual) * 100 : null;
    const ingresoRestante = Math.max(0, ingresoMensual - cuotaMensual);
    const capacidad = obtenerEstadoCapacidad(proporcionCuota);

    const textoCuota = formatearMoneda(cuotaMensual);
    const textoRestante = ingresoMensual > 0 ? formatearMoneda(ingresoRestante) : '—';

    referencias.cuota.textContent = textoCuota;
    referencias.cuota.setAttribute('data-monto-completo', textoCuota);
    referencias.restante.textContent = textoRestante;
    referencias.restante.setAttribute('data-monto-completo', textoRestante);
    referencias.estado.textContent = capacidad.etiqueta;
    referencias.estado.style.color = capacidad.color;
    referencias.porcentaje.textContent = proporcionCuota === null ? '—' : `${proporcionCuota.toFixed(1)}%`;
    referencias.porcentaje.style.color = capacidad.color;
    referencias.barra.style.width = `${Math.min(proporcionCuota || 0, 100)}%`;
    referencias.barra.style.background = capacidad.arcoColor;
    if (referencias.anillo) {
      const fraccion = Math.min(Math.max((proporcionCuota || 0) / 100, 0), 1);
      referencias.anillo.style.strokeDashoffset = String(CIRCUNFERENCIA_ANILLO * (1 - fraccion));
      referencias.anillo.style.stroke = capacidad.arcoColor;
    }
    referencias.nota.textContent = capacidad.nota;

    referencias.botonGuardar.disabled = escenariosGuardados.length >= 3;

    const listaEscenarios = [escenarioActual, ...escenariosGuardados];
    referencias.cuerpoEscenarios.innerHTML = listaEscenarios
      .map((escenario, indice) => {
        const esActual = indice === 0;
        const ahorroPositivo = escenario.ahorroTotal >= 0;
        return `
          <tr class="transition-colors hover:bg-[var(--bg-row-hover)]" style="border-top: 1px solid var(--border-divider); background: ${esActual ? 'var(--accent-blue-soft)' : 'transparent'}">
            <td class="px-4 py-3 font-medium whitespace-nowrap" style="color: var(--text-primary)">
              ${escaparHtml(escenario.nombre)}${esActual ? '<span class="estado-badge info ml-2">Actual</span>' : ''}
            </td>
            <td class="px-4 py-3 tabular-nums whitespace-nowrap" style="color: var(--text-secondary)">${formatearMoneda(escenario.monto)} · ${escenario.tasaAnual}%</td>
            <td class="px-4 py-3 whitespace-nowrap" style="color: var(--text-secondary)">${escenario.mesSalida} meses</td>
            <td class="px-4 py-3 tabular-nums font-medium whitespace-nowrap" style="color: var(--text-primary)">${formatearMoneda(escenario.cuotaMensual)}</td>
            <td class="px-4 py-3 tabular-nums font-medium whitespace-nowrap" style="color: ${ahorroPositivo ? 'var(--success-text)' : 'var(--warning-text)'}">
              ${ahorroPositivo ? '+' : '−'}${formatearMoneda(Math.abs(escenario.ahorroTotal))}
            </td>
            <td class="px-4 py-3 tabular-nums font-medium whitespace-nowrap" style="color: var(--text-primary)">${formatearMoneda(escenario.recuperado)}</td>
            <td class="px-4 py-3 whitespace-nowrap text-right">
              ${
                !esActual
                  ? `<button type="button" data-quitar-escenario="${escaparHtml(escenario.id)}" class="btn-tonal btn-tonal-pill px-2.5 py-1 text-[11.5px]" style="color: var(--danger-text)">Quitar</button>`
                  : ''
              }
            </td>
          </tr>
        `;
      })
      .join('');

    referencias.listaEscenariosMovil.innerHTML = listaEscenarios
      .map((escenario, indice) => {
        const esActual = indice === 0;
        const ahorroPositivo = escenario.ahorroTotal >= 0;
        return `
          <article class="p-4 space-y-2.5 first:border-t-0" style="border-top: 1px solid var(--border-divider); background: ${esActual ? 'var(--accent-blue-soft)' : 'transparent'}">
            <div class="flex items-center justify-between gap-2">
              <div class="font-medium text-[13.5px]" style="color: var(--text-primary)">
                ${escaparHtml(escenario.nombre)}${esActual ? '<span class="estado-badge info ml-2">Actual</span>' : ''}
              </div>
              ${
                !esActual
                  ? `<button type="button" data-quitar-escenario="${escaparHtml(escenario.id)}" class="btn-tonal btn-tonal-pill px-2.5 py-1 text-[11.5px]" style="color: var(--danger-text)">Quitar</button>`
                  : ''
              }
            </div>
            <div class="grid grid-cols-2 gap-2.5 text-[12.5px]">
              <div class="min-w-0"><span class="block text-[11px]" style="color: var(--text-muted)">Monto / tasa</span><strong ${atributoMontoRecortable(`${formatearMoneda(escenario.monto)} · ${escenario.tasaAnual}%`)} class="block font-medium tabular-nums whitespace-nowrap truncate" style="color: var(--text-secondary)">${formatearMoneda(escenario.monto)} · ${escenario.tasaAnual}%</strong></div>
              <div class="min-w-0"><span class="block text-[11px]" style="color: var(--text-muted)">Permanencia</span><strong class="font-medium" style="color: var(--text-secondary)">${escenario.mesSalida} meses</strong></div>
              <div class="min-w-0"><span class="block text-[11px]" style="color: var(--text-muted)">Cuota</span><strong ${atributoMontoRecortable(formatearMoneda(escenario.cuotaMensual))} class="block font-medium tabular-nums whitespace-nowrap truncate" style="color: var(--text-primary)">${formatearMoneda(escenario.cuotaMensual)}</strong></div>
              <div class="min-w-0"><span class="block text-[11px]" style="color: var(--text-muted)">Ahorro vs. alquiler</span><strong ${atributoMontoRecortable(`${ahorroPositivo ? '+' : '−'}${formatearMoneda(Math.abs(escenario.ahorroTotal))}`)} class="block font-medium tabular-nums whitespace-nowrap truncate" style="color: ${ahorroPositivo ? 'var(--success-text)' : 'var(--warning-text)'}">${ahorroPositivo ? '+' : '−'}${formatearMoneda(Math.abs(escenario.ahorroTotal))}</strong></div>
              <div class="col-span-2 min-w-0"><span class="block text-[11px]" style="color: var(--text-muted)">Efectivo al salir</span><strong ${atributoMontoRecortable(formatearMoneda(escenario.recuperado))} class="block font-medium tabular-nums whitespace-nowrap truncate" style="color: var(--text-primary)">${formatearMoneda(escenario.recuperado)}</strong></div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  espacio.paginaAnalisis = {
    inicializarPaginaAnalisis,
    actualizarPaginaAnalisis,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
