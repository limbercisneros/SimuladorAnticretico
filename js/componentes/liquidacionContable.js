(function (espacio) {
  'use strict';

  const { formatearMoneda } = espacio.motorFinanciero;

  /**
   * Genera el HTML del desglose contable de cierre al mes de salida.
   */
  function renderizarLiquidacionContable(datosSalida, monto, mesSalida) {
    return `
      <section class="panel-tarjeta p-3.5 sm:p-4">
        <div class="flex flex-wrap items-center justify-between gap-1 mb-3 pb-2 border-b" style="border-color: var(--border)">
          <h2 class="text-[16px] sm:text-[17px] font-extrabold flex items-center gap-2">
            <i class="fa-solid fa-receipt text-[14px]" style="color: var(--info-text)"></i>
            Liquidación Contable de Cierre (Mes ${mesSalida})
          </h2>
          <span class="text-[12.5px] font-semibold" style="color: var(--text-subtle)">
            Balance Final
          </span>
        </div>

        <div class="grid grid-cols-1 2xs:grid-cols-2 lg:grid-cols-4 gap-2.5 text-[14px]">
          <div class="p-3 rounded-xl border min-w-0" style="background: var(--surface-2); border-color: var(--border)">
            <span class="text-[12px] font-bold block mb-1" style="color: var(--success-text)">
              1. ENTRADA (DUEÑO)
            </span>
            <p class="font-extrabold text-[17px] sm:text-[18px] tabular-nums break-words">
              ${formatearMoneda(monto)}
            </p>
            <p class="text-[12.5px] font-medium mt-0.5" style="color: var(--text-muted)">
              Reintegro 100%
            </p>
          </div>

          <div class="p-3 rounded-xl border min-w-0" style="background: var(--danger-bg); border-color: var(--danger-border)">
            <span class="text-[12px] font-bold block mb-1" style="color: var(--danger-text)">
              2. SALIDA (BANCO)
            </span>
            <p class="font-extrabold text-[17px] sm:text-[18px] tabular-nums break-words" style="color: var(--danger-text)">
              − ${formatearMoneda(datosSalida.saldoPendiente)}
            </p>
            <p class="text-[12.5px] font-medium mt-0.5" style="color: var(--text-muted)">
              Extingue crédito
            </p>
          </div>

          <div class="p-3 rounded-xl border min-w-0" style="background: var(--surface-2); border-color: var(--border)">
            <span class="text-[12px] font-bold block mb-1" style="color: var(--info-text)">
              3. CUOTAS ABONADAS
            </span>
            <p class="font-extrabold text-[17px] sm:text-[18px] tabular-nums break-words">
              ${formatearMoneda(datosSalida.totalPagado)}
            </p>
            <p class="text-[12.5px] font-medium mt-0.5" style="color: var(--text-muted)">
              <strong>${mesSalida}</strong> cuotas pagadas
            </p>
          </div>

          <div class="p-3 rounded-xl border min-w-0" style="background: var(--warning-bg); border-color: var(--warning-border)">
            <span class="text-[12px] font-bold block mb-1" style="color: var(--warning-text)">
              4. INTERESES (COSTO)
            </span>
            <p class="font-extrabold text-[17px] sm:text-[18px] tabular-nums break-words" style="color: var(--warning-text)">
              ${formatearMoneda(datosSalida.totalInteres)}
            </p>
            <p class="text-[12.5px] font-medium mt-0.5" style="color: var(--text-muted)">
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
