(function (espacio) {
  'use strict';

  const { formatearMoneda, escaparHtml } = espacio.motorFinanciero;
  const { obtenerIconoSvg } = espacio.iconos;
  const { atributoMontoRecortable } = espacio.gestorMontos;

  let contenedorAnalisis = null;
  let referencias = {};

  function obtenerEstadoCapacidad(proporcionCuota) {
    if (proporcionCuota === null) {
      return {
        etiqueta: 'Ingresa tus ingresos',
        color: 'var(--text-subtle)',
        nota: 'Necesitamos este dato para evaluar la cuota.',
      };
    }
    if (proporcionCuota <= 30) {
      return {
        etiqueta: 'Cuota dentro de referencia',
        color: 'var(--success-text)',
        nota: 'La cuota usa hasta 30% de tus ingresos mensuales.',
      };
    }
    if (proporcionCuota <= 40) {
      return {
        etiqueta: 'Cuota exige atención',
        color: 'var(--warning-text)',
        nota: 'La cuota representa entre 30% y 40% de tus ingresos.',
      };
    }
    return {
      etiqueta: 'Cuota de alta presión',
      color: 'var(--danger-text)',
      nota: 'La cuota supera 40% de tus ingresos; revisa el plazo o el monto.',
    };
  }

  /**
   * Inicializa la vista de análisis de capacidad de pago y comparación de escenarios.
   */
  function inicializarPaginaAnalisis(contenedor, acciones) {
    contenedorAnalisis = contenedor;
    contenedor.innerHTML = `
      <main class="p-3 sm:p-4 lg:p-5 max-w-[1160px] w-full mx-auto space-y-3.5">
        <section class="panel-tarjeta p-4">
          <div class="flex flex-wrap items-start justify-between gap-2.5 border-b pb-3" style="border-color: var(--border)">
            <div>
              <h1 class="text-[17px] sm:text-[18px] font-extrabold">Análisis de capacidad de pago</h1>
              <p class="text-[13.5px] font-medium mt-0.5" style="color: var(--text-subtle)">
                Evalúa si puedes sostener la <strong>cuota completa</strong>, no solo el costo financiero.
              </p>
            </div>
            <label class="flex items-center justify-between sm:justify-start gap-2 w-full sm:w-auto text-[14px] font-bold" style="color: var(--text-muted)">
              <span>Ingreso mensual</span>
              <span class="flex items-center gap-1.5">
                <input
                  type="number"
                  inputmode="decimal"
                  id="entrada-ingreso-mensual"
                  min="0"
                  step="100"
                  value="0"
                  class="w-28 h-9 sm:h-8 px-2 rounded-lg text-right text-[14px] font-bold tabular-nums outline-none border"
                  style="background: var(--surface-2); border-color: var(--border); color: var(--text)"
                />
                <span class="text-[12px] font-semibold" style="color: var(--text-subtle)">Bs/mes</span>
              </span>
            </label>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3">
            <div class="p-3.5 rounded-xl border min-w-0" style="background: var(--surface-2); border-color: var(--border)">
              <p class="text-[13px] font-semibold" style="color: var(--text-subtle)">Cuota mensual requerida</p>
              <p id="capacidad-cuota" class="mt-1 text-[23px] sm:text-[26px] font-extrabold tabular-nums whitespace-nowrap truncate"></p>
            </div>
            <div class="p-3.5 rounded-xl border min-w-0" style="background: var(--surface-2); border-color: var(--border)">
              <p class="text-[13px] font-semibold" style="color: var(--text-subtle)">Ingreso restante tras cuota</p>
              <p id="capacidad-restante" class="mt-1 text-[23px] sm:text-[26px] font-extrabold tabular-nums whitespace-nowrap truncate"></p>
            </div>
            <div class="p-3.5 rounded-xl border min-w-0" style="background: var(--surface-2); border-color: var(--border)">
              <p class="text-[13px] font-semibold" style="color: var(--text-subtle)">Estado</p>
              <p id="capacidad-estado" class="mt-1 text-[17px] sm:text-[18px] font-extrabold"></p>
            </div>
          </div>

          <div class="mt-3 p-3.5 rounded-xl border" style="background: var(--surface-2); border-color: var(--border)">
            <div class="flex justify-between gap-2 text-[14px] font-bold">
              <span>Proporción de ingresos destinada a la cuota</span>
              <span id="capacidad-porcentaje" class="tabular-nums"></span>
            </div>
            <div class="h-3 mt-2 rounded-full overflow-hidden bg-[var(--surface-3)]" aria-label="Porcentaje de ingreso destinado a la cuota">
              <div id="capacidad-barra" class="h-full rounded-full transition-all duration-300"></div>
            </div>
            <p id="capacidad-nota" class="mt-2 text-[13px] font-medium" style="color: var(--text-subtle)"></p>
          </div>
        </section>

        <section id="seccion-escenarios" class="panel-tarjeta overflow-hidden">
          <div class="p-4 border-b flex flex-wrap items-center justify-between gap-2.5" style="border-color: var(--border)">
            <div>
              <h2 class="text-[16px] sm:text-[17px] font-extrabold">Comparación de escenarios</h2>
              <p class="text-[13px] font-medium mt-0.5" style="color: var(--text-subtle)">
                Guarda hasta tres alternativas y compáralas con el escenario actual.
              </p>
            </div>
            <button
              type="button"
              id="boton-guardar-escenario"
              class="w-full sm:w-auto h-9 px-3.5 rounded-lg text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 disabled:opacity-40 active:scale-95 transition-transform"
              style="background: var(--accent); color: var(--accent-contrast)"
            >
              ${obtenerIconoSvg('agregar', 'w-4 h-4')} Guardar escenario actual
            </button>
          </div>

          <div id="lista-tarjetas-escenarios" class="md:hidden divide-y" style="border-color: var(--border)"></div>

          <div class="hidden md:block overflow-x-auto barra-desplazamiento">
            <table class="w-full min-w-[820px] text-left text-[13.5px] sm:text-[14px]">
              <thead style="background: var(--surface-2); color: var(--text-subtle)" class="text-[12px] font-bold uppercase tracking-wider">
                <tr>
                  <th class="px-3.5 py-2.5">Escenario</th>
                  <th class="px-3.5 py-2.5">Monto / tasa</th>
                  <th class="px-3.5 py-2.5">Permanencia</th>
                  <th class="px-3.5 py-2.5">Cuota</th>
                  <th class="px-3.5 py-2.5">Ahorro vs. alquiler</th>
                  <th class="px-3.5 py-2.5">Efectivo al salir</th>
                  <th class="px-3.5 py-2.5"></th>
                </tr>
              </thead>
              <tbody id="cuerpo-tabla-escenarios"></tbody>
            </table>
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
    referencias.barra.style.background = capacidad.color;
    referencias.nota.textContent = capacidad.nota;

    referencias.botonGuardar.disabled = escenariosGuardados.length >= 3;

    const listaEscenarios = [escenarioActual, ...escenariosGuardados];
    referencias.cuerpoEscenarios.innerHTML = listaEscenarios
      .map((escenario, indice) => {
        const esActual = indice === 0;
        const ahorroPositivo = escenario.ahorroTotal >= 0;
        return `
          <tr class="border-t" style="border-color: var(--border); background: ${esActual ? 'var(--accent-soft)' : 'transparent'}">
            <td class="px-3.5 py-3 font-bold whitespace-nowrap">
              ${escaparHtml(escenario.nombre)}${esActual ? '<span class="ml-1.5 text-[11.5px] font-bold" style="color: var(--info-text)">ACTUAL</span>' : ''}
            </td>
            <td class="px-3.5 py-3 tabular-nums font-semibold whitespace-nowrap">${formatearMoneda(escenario.monto)} · ${escenario.tasaAnual}%</td>
            <td class="px-3.5 py-3 font-semibold whitespace-nowrap">${escenario.mesSalida} meses</td>
            <td class="px-3.5 py-3 tabular-nums font-bold whitespace-nowrap">${formatearMoneda(escenario.cuotaMensual)}</td>
            <td class="px-3.5 py-3 tabular-nums font-bold whitespace-nowrap" style="color: ${ahorroPositivo ? 'var(--success-text)' : 'var(--warning-text)'}">
              ${ahorroPositivo ? '+' : '−'}${formatearMoneda(Math.abs(escenario.ahorroTotal))}
            </td>
            <td class="px-3.5 py-3 tabular-nums font-bold whitespace-nowrap">${formatearMoneda(escenario.recuperado)}</td>
            <td class="px-3.5 py-3 whitespace-nowrap">
              ${
                !esActual
                  ? `<button type="button" data-quitar-escenario="${escaparHtml(escenario.id)}" class="text-[13px] font-bold" style="color: var(--danger-text)">Quitar</button>`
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
          <article class="p-3.5 space-y-2.5 border-t first:border-t-0" style="border-color: var(--border); background: ${esActual ? 'var(--accent-soft)' : 'transparent'}">
            <div class="flex items-center justify-between gap-2">
              <div class="font-bold text-[14.5px]">
                ${escaparHtml(escenario.nombre)}${esActual ? '<span class="ml-1.5 text-[12px] font-bold" style="color: var(--info-text)">ACTUAL</span>' : ''}
              </div>
              ${
                !esActual
                  ? `<button type="button" data-quitar-escenario="${escaparHtml(escenario.id)}" class="px-2.5 py-1 rounded border text-[12.5px] font-bold" style="border-color: var(--danger-border); color: var(--danger-text)">Quitar</button>`
                  : ''
              }
            </div>
            <div class="grid grid-cols-2 gap-2.5 text-[13.5px]">
              <div class="min-w-0"><span class="block text-[12px] font-semibold" style="color: var(--text-subtle)">Monto / tasa</span><strong ${atributoMontoRecortable(`${formatearMoneda(escenario.monto)} · ${escenario.tasaAnual}%`)} class="block tabular-nums whitespace-nowrap truncate">${formatearMoneda(escenario.monto)} · ${escenario.tasaAnual}%</strong></div>
              <div class="min-w-0"><span class="block text-[12px] font-semibold" style="color: var(--text-subtle)">Permanencia</span><strong>${escenario.mesSalida} meses</strong></div>
              <div class="min-w-0"><span class="block text-[12px] font-semibold" style="color: var(--text-subtle)">Cuota</span><strong ${atributoMontoRecortable(formatearMoneda(escenario.cuotaMensual))} class="block tabular-nums whitespace-nowrap truncate">${formatearMoneda(escenario.cuotaMensual)}</strong></div>
              <div class="min-w-0"><span class="block text-[12px] font-semibold" style="color: var(--text-subtle)">Ahorro vs. alquiler</span><strong ${atributoMontoRecortable(`${ahorroPositivo ? '+' : '−'}${formatearMoneda(Math.abs(escenario.ahorroTotal))}`)} class="block tabular-nums whitespace-nowrap truncate" style="color: ${ahorroPositivo ? 'var(--success-text)' : 'var(--warning-text)'}">${ahorroPositivo ? '+' : '−'}${formatearMoneda(Math.abs(escenario.ahorroTotal))}</strong></div>
              <div class="col-span-2 min-w-0"><span class="block text-[12px] font-semibold" style="color: var(--text-subtle)">Efectivo al salir</span><strong ${atributoMontoRecortable(formatearMoneda(escenario.recuperado))} class="block tabular-nums whitespace-nowrap truncate">${formatearMoneda(escenario.recuperado)}</strong></div>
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
