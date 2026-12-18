(function (espacio) {
  'use strict';

  const { formatearMoneda } = espacio.motorFinanciero;
  const { obtenerIconoSvg } = espacio.iconos;
  const { atributoMontoRecortable } = espacio.gestorMontos;

  /**
   * Genera el HTML del veredicto financiero principal.
   */
  function renderizarTarjetaDecision(datosSalida, mesSalida, plazoTotalMeses, alquilerReferencia, cuotaMensual) {
    const tieneAlquilerReferencia = alquilerReferencia > 0;
    const esVentajoso = datosSalida.esVentajoso;

    const etiquetaResultado = !tieneAlquilerReferencia
      ? 'Falta comparar con alquiler'
      : esVentajoso
        ? 'Conviene frente a alquilar'
        : 'Cuesta más que alquilar';

    const valorResultado = tieneAlquilerReferencia
      ? formatearMoneda(Math.abs(datosSalida.ahorroTotal))
      : 'Ingresa un alquiler';

    const claseBadgeResultado = !tieneAlquilerReferencia
      ? 'estado-badge'
      : esVentajoso
        ? 'estado-badge ok'
        : 'estado-badge warn';

    return `
      <section class="group-card h-full flex flex-col justify-between overflow-hidden">
        <div class="p-5 sm:p-6">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
            <span class="micro-titulo flex items-center gap-1.5">
              ${obtenerIconoSvg('veredicto', 'w-3.5 h-3.5', 'color: var(--text-muted)')}
              Decisión · permanencia de ${mesSalida} meses
            </span>
            <span class="kbd-chip">Crédito: ${plazoTotalMeses}m</span>
          </div>

          <p class="text-[13px] font-normal" style="color: var(--text-muted)">${etiquetaResultado}</p>
          <div class="flex flex-wrap items-baseline gap-2.5 mt-1 min-w-0">
            <p
              ${atributoMontoRecortable(valorResultado)}
              class="max-w-full text-[28px] 2xs:text-[32px] sm:text-[36px] font-semibold tracking-tight tabular-nums leading-tight whitespace-nowrap truncate"
              style="color: var(--text-primary)"
            >
              ${valorResultado}
            </p>
            ${
              tieneAlquilerReferencia
                ? `<span class="${claseBadgeResultado} shrink-0">
                    ${esVentajoso ? 'Ahorro total' : 'Sobrecosto total'}
                  </span>`
                : ''
            }
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2" style="border-top: 1px solid var(--border-divider); background: var(--bg-group-solid)">
          <div class="px-5 py-3.5 min-w-0">
            <span class="block text-[11.5px]" style="color: var(--text-muted)">Compromiso mensual</span>
            <p
              ${atributoMontoRecortable(`${formatearMoneda(cuotaMensual)}/mes`)}
              class="text-[13.5px] mt-0.5 tabular-nums"
              style="color: var(--text-secondary)"
            >
              <strong class="font-semibold" style="color: var(--text-primary)">${formatearMoneda(cuotaMensual)}/mes</strong> durante ${mesSalida} meses
            </p>
          </div>

          ${
            tieneAlquilerReferencia
              ? `<div class="px-5 py-3.5 min-w-0 sm:border-l" style="border-color: var(--border-divider)">
                  <span class="block text-[11.5px]" style="color: var(--text-muted)">Costo efectivo de vivienda</span>
                  <p
                    ${atributoMontoRecortable(`${formatearMoneda(datosSalida.alquilerMensualEquivalente)}/mes`)}
                    class="text-[13.5px] mt-0.5 tabular-nums"
                    style="color: var(--text-secondary)"
                  >
                    <strong class="font-semibold" style="color: var(--text-primary)">${formatearMoneda(datosSalida.alquilerMensualEquivalente)}/mes</strong> con adicionales
                  </p>
                </div>`
              : ''
          }
        </div>
      </section>
    `;
  }

  espacio.tarjetaDecision = {
    renderizarTarjetaDecision,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
