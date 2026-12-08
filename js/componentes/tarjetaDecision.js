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

    return `
      <section
        class="rounded-2xl p-4 sm:p-5 h-full flex flex-col justify-between relative overflow-hidden"
        style="background: var(--hero-bg); color: var(--hero-text); box-shadow: var(--shadow-md)"
      >
        <div>
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span class="text-[12.5px] sm:text-[13px] font-bold uppercase tracking-wider flex items-center gap-1.5" style="color: var(--hero-muted)">
              ${obtenerIconoSvg('veredicto', 'w-4 h-4')}
              Decisión para una permanencia de ${mesSalida} meses
            </span>
            <span class="px-2.5 py-0.5 rounded-full text-[12px] font-bold tracking-wide shrink-0" style="background: var(--hero-badge)">
              Crédito: ${plazoTotalMeses} meses
            </span>
          </div>

          <div class="my-2">
            <p class="text-[13.5px] sm:text-[14px] font-bold uppercase tracking-wide" style="color: var(--hero-muted)">${etiquetaResultado}</p>
            <div class="flex flex-wrap items-baseline gap-2.5 sm:gap-3 mt-1 min-w-0">
              <p
                ${atributoMontoRecortable(valorResultado)}
                class="max-w-full text-[30px] 2xs:text-[34px] xs:text-[38px] sm:text-[44px] font-black tracking-tight tabular-nums leading-none whitespace-nowrap truncate"
              >
                ${valorResultado}
              </p>
              ${
                tieneAlquilerReferencia
                  ? `<span class="text-[13.5px] sm:text-[14px] font-bold px-2.5 py-1 rounded shrink-0 ${
                      esVentajoso ? 'bg-emerald-950/35 text-emerald-100' : 'bg-amber-950/35 text-amber-100'
                    }">
                      ${esVentajoso ? 'ahorro total' : 'sobrecosto total'}
                    </span>`
                  : ''
              }
            </div>
          </div>
        </div>

        <div class="mt-3 pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[14px]">
          <div class="min-w-0">
            <span class="block text-[12.5px] font-semibold" style="color: var(--hero-muted)">
              Compromiso mensual:
            </span>
            <p
              ${atributoMontoRecortable(`${formatearMoneda(cuotaMensual)}/mes`)}
              class="text-[15px] sm:text-[16px] font-bold text-white/95 mt-0.5 leading-snug"
            >
              <strong>${formatearMoneda(cuotaMensual)}/mes</strong> durante ${mesSalida} meses.
            </p>
          </div>

          ${
            tieneAlquilerReferencia
              ? `<div class="min-w-0">
                  <span class="block text-[12.5px] font-semibold" style="color: var(--hero-muted)">
                    Costo efectivo de vivienda:
                  </span>
                  <p
                    ${atributoMontoRecortable(`${formatearMoneda(datosSalida.alquilerMensualEquivalente)}/mes`)}
                    class="text-[15px] sm:text-[16px] font-bold text-white mt-0.5 leading-snug"
                  >
                    <strong>${formatearMoneda(datosSalida.alquilerMensualEquivalente)}/mes</strong>, incluyendo costos adicionales.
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
