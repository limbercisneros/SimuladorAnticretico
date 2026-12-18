(function (espacio) {
  'use strict';

  const { formatearMoneda } = espacio.motorFinanciero;
  const { obtenerIconoSvg } = espacio.iconos;
  const { atributoMontoRecortable } = espacio.gestorMontos;

  /**
   * Genera el HTML del desglose contable de cierre al mes de salida.
   */
  function renderizarLiquidacionContable(datosSalida, monto, mesSalida) {
    const montoEntrada = formatearMoneda(monto);
    const montoSalida = `− ${formatearMoneda(datosSalida.saldoPendiente)}`;
    const montoCuotas = formatearMoneda(datosSalida.totalPagado);
    const montoInteres = formatearMoneda(datosSalida.totalInteres);

    return `
      <section class="space-y-2.5">
        <div class="flex items-center justify-between gap-2 px-0.5">
          <h2 class="text-[13.5px] font-semibold flex items-center gap-2" style="color: var(--text-primary)">
            ${obtenerIconoSvg('recibo', 'w-4 h-4', 'color: var(--text-muted)')}
            Liquidación contable de cierre (Mes ${mesSalida})
          </h2>
          <span class="estado-badge">Balance final</span>
        </div>

        <div class="group-card overflow-hidden grid grid-cols-1 2xs:grid-cols-2 lg:grid-cols-4">
          <div class="p-4 min-w-0" style="border-bottom: 1px solid var(--border-divider)">
            <span class="micro-titulo block mb-1 truncate" style="color: var(--success-text)">
              1. Entrada (Dueño)
            </span>
            <p
              ${atributoMontoRecortable(montoEntrada)}
              class="font-semibold text-[16px] sm:text-[17px] tabular-nums whitespace-nowrap truncate"
              style="color: var(--text-primary)"
            >
              ${montoEntrada}
            </p>
            <p class="text-[12px] mt-0.5 truncate" style="color: var(--text-muted)">
              Reintegro 100%
            </p>
          </div>

          <div class="p-4 min-w-0 2xs:border-l" style="border-color: var(--border-divider); border-bottom: 1px solid var(--border-divider)">
            <span class="micro-titulo block mb-1 truncate" style="color: var(--danger-text)">
              2. Salida (Banco)
            </span>
            <p
              ${atributoMontoRecortable(montoSalida)}
              class="font-semibold text-[16px] sm:text-[17px] tabular-nums whitespace-nowrap truncate"
              style="color: var(--danger-text)"
            >
              ${montoSalida}
            </p>
            <p class="text-[12px] mt-0.5 truncate" style="color: var(--text-muted)">
              Extingue crédito
            </p>
          </div>

          <div class="p-4 min-w-0 lg:border-l" style="border-color: var(--border-divider)">
            <span class="micro-titulo block mb-1 truncate" style="color: var(--text-secondary)">
              3. Cuotas abonadas
            </span>
            <p
              ${atributoMontoRecortable(montoCuotas)}
              class="font-semibold text-[16px] sm:text-[17px] tabular-nums whitespace-nowrap truncate"
              style="color: var(--text-primary)"
            >
              ${montoCuotas}
            </p>
            <p class="text-[12px] mt-0.5 truncate" style="color: var(--text-muted)">
              ${mesSalida} cuotas pagadas
            </p>
          </div>

          <div class="p-4 min-w-0 2xs:border-l" style="border-color: var(--border-divider)">
            <span class="micro-titulo block mb-1 truncate" style="color: var(--warning-text)">
              4. Intereses (Costo)
            </span>
            <p
              ${atributoMontoRecortable(montoInteres)}
              class="font-semibold text-[16px] sm:text-[17px] tabular-nums whitespace-nowrap truncate"
              style="color: var(--warning-text)"
            >
              ${montoInteres}
            </p>
            <p class="text-[12px] mt-0.5 truncate" style="color: var(--text-muted)">
              Costo irrecuperable
            </p>
          </div>
        </div>
        ${
          datosSalida.costosAdicionales > 0
            ? `<p class="text-[12px] px-0.5" style="color: var(--text-muted)">
                Costos adicionales incluidos en el análisis: <span class="font-mono-num" style="color: var(--text-primary)">${formatearMoneda(datosSalida.costosAdicionales)}</span>. No reducen el efectivo de liquidación, pero sí el ahorro frente a alquilar.
              </p>`
            : ''
        }
      </section>
    `;
  }

  espacio.liquidacionContable = {
    renderizarLiquidacionContable,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
