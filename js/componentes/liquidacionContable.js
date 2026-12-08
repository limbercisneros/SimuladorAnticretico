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
      <section class="panel-tarjeta p-3.5 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-1 mb-3 pb-2 border-b" style="border-color: var(--border)">
          <h2 class="text-[16px] sm:text-[17px] font-extrabold flex items-center gap-2">
            ${obtenerIconoSvg('recibo', 'w-4 h-4', 'color: var(--info-text)')}
            Liquidación Contable de Cierre (Mes ${mesSalida})
          </h2>
          <span class="text-[12.5px] font-semibold" style="color: var(--text-subtle)">
            Balance Final
          </span>
        </div>

        <div class="grid grid-cols-1 2xs:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[14px]">
          <div class="p-3 rounded-xl border min-w-0" style="background: var(--surface-2); border-color: var(--border)">
            <span class="text-[12px] font-bold block mb-1 truncate" style="color: var(--success-text)">
              1. ENTRADA (DUEÑO)
            </span>
            <p
              ${atributoMontoRecortable(montoEntrada)}
              class="font-extrabold text-[16px] sm:text-[17px] tabular-nums whitespace-nowrap truncate"
            >
              ${montoEntrada}
            </p>
            <p class="text-[12.5px] font-medium mt-0.5 truncate" style="color: var(--text-muted)">
              Reintegro 100%
            </p>
          </div>

          <div class="p-3 rounded-xl border min-w-0" style="background: var(--danger-bg); border-color: var(--danger-border)">
            <span class="text-[12px] font-bold block mb-1 truncate" style="color: var(--danger-text)">
              2. SALIDA (BANCO)
            </span>
            <p
              ${atributoMontoRecortable(montoSalida)}
              class="font-extrabold text-[16px] sm:text-[17px] tabular-nums whitespace-nowrap truncate"
              style="color: var(--danger-text)"
            >
              ${montoSalida}
            </p>
            <p class="text-[12.5px] font-medium mt-0.5 truncate" style="color: var(--text-muted)">
              Extingue crédito
            </p>
          </div>

          <div class="p-3 rounded-xl border min-w-0" style="background: var(--surface-2); border-color: var(--border)">
            <span class="text-[12px] font-bold block mb-1 truncate" style="color: var(--info-text)">
              3. CUOTAS ABONADAS
            </span>
            <p
              ${atributoMontoRecortable(montoCuotas)}
              class="font-extrabold text-[16px] sm:text-[17px] tabular-nums whitespace-nowrap truncate"
            >
              ${montoCuotas}
            </p>
            <p class="text-[12.5px] font-medium mt-0.5 truncate" style="color: var(--text-muted)">
              <strong>${mesSalida}</strong> cuotas pagadas
            </p>
          </div>

          <div class="p-3 rounded-xl border min-w-0" style="background: var(--warning-bg); border-color: var(--warning-border)">
            <span class="text-[12px] font-bold block mb-1 truncate" style="color: var(--warning-text)">
              4. INTERESES (COSTO)
            </span>
            <p
              ${atributoMontoRecortable(montoInteres)}
              class="font-extrabold text-[16px] sm:text-[17px] tabular-nums whitespace-nowrap truncate"
              style="color: var(--warning-text)"
            >
              ${montoInteres}
            </p>
            <p class="text-[12.5px] font-medium mt-0.5 truncate" style="color: var(--text-muted)">
              Costo irrecuperable
            </p>
          </div>
        </div>
        ${
          datosSalida.costosAdicionales > 0
            ? `<p class="mt-2.5 text-[13px] font-medium" style="color: var(--text-subtle)">
                Costos adicionales incluidos en el análisis: <strong style="color: var(--text)">${formatearMoneda(datosSalida.costosAdicionales)}</strong>. No reducen el efectivo de liquidación, pero sí el ahorro frente a alquilar.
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
