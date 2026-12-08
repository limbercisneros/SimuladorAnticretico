(function (espacio) {
  'use strict';

  const { formatearMoneda, escaparHtml } = espacio.motorFinanciero;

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
      <main class="p-3 sm:p-4 lg:p-5 max-w-[1140px] w-full mx-auto space-y-3">
        <section class="panel-tarjeta p-3.5 sm:p-4">
          <div class="flex flex-wrap items-start justify-between gap-2 border-b pb-2.5" style="border-color: var(--border)">
            <div>
              <h1 class="text-[13px] sm:text-[14px] font-bold">Análisis de capacidad de pago</h1>
              <p class="text-[10px] sm:text-[10.5px] mt-0.5" style="color: var(--text-subtle)">
                Evalúa si puedes sostener la cuota completa, no solo el costo financiero.
              </p>
            </div>
            <label class="flex items-center justify-between sm:justify-start gap-1.5 w-full sm:w-auto text-[11px] sm:text-[10.5px] font-semibold" style="color: var(--text-muted)">
              <span>Ingreso mensual</span>
              <span class="flex items-center gap-1.5">
                <input
                  type="number"
                  inputmode="decimal"
                  id="entrada-ingreso-mensual"
                  min="0"
                  step="100"
                  value="0"
                  class="w-24 h-8 sm:h-7 px-2 sm:px-1.5 rounded-lg text-right font-bold tabular-nums outline-none border"
                  style="background: var(--surface-2); border-color: var(--border); color: var(--text)"
                />
                <span class="text-[9.5px]" style="color: var(--text-subtle)">Bs/mes</span>
              </span>
            </label>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-3">
            <div class="p-3 rounded-xl border" style="background: var(--surface-2); border-color: var(--border)">
              <p class="text-[10px]" style="color: var(--text-subtle)">Cuota mensual requerida</p>
              <p id="capacidad-cuota" class="mt-1 text-[18px] sm:text-[19px] font-extrabold tabular-nums"></p>
            </div>
            <div class="p-3 rounded-xl border" style="background: var(--surface-2); border-color: var(--border)">
              <p class="text-[10px]" style="color: var(--text-subtle)">Ingreso restante tras cuota</p>
              <p id="capacidad-restante" class="mt-1 text-[18px] sm:text-[19px] font-extrabold tabular-nums"></p>
            </div>
            <div class="p-3 rounded-xl border" style="background: var(--surface-2); border-color: var(--border)">
              <p class="text-[10px]" style="color: var(--text-subtle)">Estado</p>
              <p id="capacidad-estado" class="mt-1 text-[14px] font-extrabold"></p>
            </div>
          </div>

          <div class="mt-3 p-3 rounded-xl border" style="background: var(--surface-2); border-color: var(--border)">
            <div class="flex justify-between gap-2 text-[10.5px] font-semibold">
              <span>Proporción de ingresos destinada a la cuota</span>
              <span id="capacidad-porcentaje" class="tabular-nums"></span>
            </div>
            <div class="h-3 mt-2 rounded-full overflow-hidden bg-[var(--surface-3)]" aria-label="Porcentaje de ingreso destinado a la cuota">
              <div id="capacidad-barra" class="h-full rounded-full transition-all duration-300"></div>
            </div>
            <p id="capacidad-nota" class="mt-1.5 text-[10px]" style="color: var(--text-subtle)"></p>
          </div>
        </section>

        <section id="seccion-escenarios" class="panel-tarjeta overflow-hidden">
          <div class="p-3.5 sm:p-4 border-b flex flex-wrap items-center justify-between gap-2.5" style="border-color: var(--border)">
            <div>
              <h2 class="text-[13px] font-bold">Comparación de escenarios</h2>
              <p class="text-[10px] mt-0.5" style="color: var(--text-subtle)">
                Guarda hasta tres alternativas y compáralas con el escenario actual.
              </p>
            </div>
            <button
              type="button"
              id="boton-guardar-escenario"
              class="w-full sm:w-auto h-9 sm:h-8 px-3 sm:px-2.5 rounded-lg text-[11px] sm:text-[10.5px] font-bold disabled:opacity-40 active:scale-95 transition-transform"
              style="background: var(--accent); color: var(--accent-contrast)"
            >
              <i class="fa-solid fa-plus mr-1"></i> Guardar escenario actual
            </button>
          </div>

          <div id="lista-tarjetas-escenarios" class="md:hidden divide-y" style="border-color: var(--border)"></div>

          <div class="hidden md:block overflow-x-auto barra-desplazamiento">
            <table class="w-full min-w-[720px] text-left text-[10.5px] sm:text-[11px]">
              <thead style="background: var(--surface-2); color: var(--text-subtle)" class="text-[9px] uppercase tracking-wider">
                <tr>
                  <th class="px-3 py-2">Escenario</th>
                  <th class="px-3 py-2">Monto / tasa</th>
                  <th class="px-3 py-2">Permanencia</th>
                  <th class="px-3 py-2">Cuota</th>
                  <th class="px-3 py-2">Ahorro vs. alquiler</th>
                  <th class="px-3 py-2">Efectivo al salir</th>
                  <th class="px-3 py-2"></th>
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

    referencias.cuota.textContent = formatearMoneda(cuotaMensual);
    referencias.restante.textContent = ingresoMensual > 0 ? formatearMoneda(ingresoRestante) : '—';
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
            <td class="px-3 py-2.5 font-bold">
              ${escaparHtml(escenario.nombre)}${esActual ? '<span class="ml-1.5 text-[9px] font-semibold" style="color: var(--info-text)">ACTUAL</span>' : ''}
            </td>
            <td class="px-3 py-2.5 tabular-nums">${formatearMoneda(escenario.monto)} · ${escenario.tasaAnual}%</td>
            <td class="px-3 py-2.5">${escenario.mesSalida} meses</td>
            <td class="px-3 py-2.5 tabular-nums">${formatearMoneda(escenario.cuotaMensual)}</td>
            <td class="px-3 py-2.5 tabular-nums" style="color: ${ahorroPositivo ? 'var(--success-text)' : 'var(--warning-text)'}">
              ${ahorroPositivo ? '+' : '−'}${formatearMoneda(Math.abs(escenario.ahorroTotal))}
            </td>
            <td class="px-3 py-2.5 tabular-nums">${formatearMoneda(escenario.recuperado)}</td>
            <td class="px-3 py-2.5">
              ${
                !esActual
                  ? `<button type="button" data-quitar-escenario="${escaparHtml(escenario.id)}" class="text-[10px]" style="color: var(--danger-text)">Quitar</button>`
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
          <article class="p-3.5 space-y-2 border-t first:border-t-0" style="border-color: var(--border); background: ${esActual ? 'var(--accent-soft)' : 'transparent'}">
            <div class="flex items-center justify-between gap-2">
              <div class="font-bold text-[12px]">
                ${escaparHtml(escenario.nombre)}${esActual ? '<span class="ml-1.5 text-[9.5px] font-semibold" style="color: var(--info-text)">ACTUAL</span>' : ''}
              </div>
              ${
                !esActual
                  ? `<button type="button" data-quitar-escenario="${escaparHtml(escenario.id)}" class="px-2 py-1 rounded border text-[10.5px] font-semibold" style="border-color: var(--danger-border); color: var(--danger-text)">Quitar</button>`
                  : ''
              }
            </div>
            <div class="grid grid-cols-2 gap-2 text-[11px]">
              <div><span class="block text-[9.5px]" style="color: var(--text-subtle)">Monto / tasa</span><strong class="tabular-nums">${formatearMoneda(escenario.monto)} · ${escenario.tasaAnual}%</strong></div>
              <div><span class="block text-[9.5px]" style="color: var(--text-subtle)">Permanencia</span><strong>${escenario.mesSalida} meses</strong></div>
              <div><span class="block text-[9.5px]" style="color: var(--text-subtle)">Cuota</span><strong class="tabular-nums">${formatearMoneda(escenario.cuotaMensual)}</strong></div>
              <div><span class="block text-[9.5px]" style="color: var(--text-subtle)">Ahorro vs. alquiler</span><strong class="tabular-nums" style="color: ${ahorroPositivo ? 'var(--success-text)' : 'var(--warning-text)'}">${ahorroPositivo ? '+' : '−'}${formatearMoneda(Math.abs(escenario.ahorroTotal))}</strong></div>
              <div class="col-span-2"><span class="block text-[9.5px]" style="color: var(--text-subtle)">Efectivo al salir</span><strong class="tabular-nums">${formatearMoneda(escenario.recuperado)}</strong></div>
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
