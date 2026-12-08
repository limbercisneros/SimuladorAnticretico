(function (espacio) {
  'use strict';

  const { formatearMoneda } = espacio.motorFinanciero;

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

    return `
      <section
        class="rounded-2xl p-3.5 sm:p-5 relative overflow-hidden"
        style="background: var(--hero-bg); color: var(--hero-text); box-shadow: var(--shadow-md)"
      >
        <div class="flex flex-wrap items-center justify-between gap-1.5 mb-1.5">
          <span class="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5" style="color: var(--hero-muted)">
            <i class="fa-solid fa-hand-holding-dollar text-[11px] sm:text-[12px]"></i>
            Decisión para una permanencia de ${mesSalida} meses
          </span>
          <span class="px-2 py-0.5 rounded-full text-[9.5px] sm:text-[10px] font-bold tracking-wide" style="background: var(--hero-badge)">
            Crédito: ${plazoTotalMeses} meses
          </span>
        </div>

        <div class="my-1 flex flex-wrap items-baseline gap-2 sm:gap-3">
          <div class="min-w-0">
            <p class="text-[10px] sm:text-[11px] font-bold uppercase tracking-wide" style="color: var(--hero-muted)">${etiquetaResultado}</p>
            <p class="text-[24px] 2xs:text-[28px] xs:text-[32px] sm:text-[38px] font-black tracking-tight tabular-nums leading-none mt-1 break-words">
              ${valorResultado}
            </p>
          </div>
          ${
            tieneAlquilerReferencia
              ? `<span class="text-[11px] sm:text-[12px] font-bold px-2 py-0.5 rounded ${
                  esVentajoso ? 'bg-emerald-950/35 text-emerald-100' : 'bg-amber-950/35 text-amber-100'
                }">
                  ${esVentajoso ? 'ahorro total' : 'sobrecosto total'}
                </span>`
              : ''
          }
        </div>

        <div class="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] sm:text-[11.5px]">
          <div>
            <span class="block text-[10px] sm:text-[10.5px]" style="color: var(--hero-muted)">
              Compromiso mensual:
            </span>
            <p class="font-semibold text-white/95 mt-0.5 leading-snug">
              ${formatearMoneda(cuotaMensual)}/mes durante ${mesSalida} meses.
            </p>
          </div>

          ${
            tieneAlquilerReferencia
              ? `<div>
                  <span class="block text-[10px] sm:text-[10.5px]" style="color: var(--hero-muted)">
                    Costo efectivo de vivienda:
                  </span>
                  <p class="font-bold text-white mt-0.5 leading-snug">
                    ${formatearMoneda(datosSalida.alquilerMensualEquivalente)}/mes, incluyendo costos adicionales.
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
