(function (espacio) {
  'use strict';

  const { formatearMoneda } = espacio.motorFinanciero;

  /**
   * Genera el HTML del desglose contable de cierre al mes de salida.
   */
  function renderizarLiquidacionContable(datosSalida, monto, mesSalida) {
    return `
      <section class="panel-tarjeta p-3.5 sm:p-4">
        <div class="flex items-center justify-between mb-2 pb-2 border-b" style="border-color: var(--border)">
          <h2 class="text-[12px] sm:text-[13px] font-bold flex items-center gap-1.5">
            <i class="fa-solid fa-receipt text-[11px]" style="color: var(--info-text)"></i>
            Liquidación Contable de Cierre (Mes ${mesSalida})
          </h2>
          <span class="text-[9.5px] sm:text-[10px] font-medium" style="color: var(--text-subtle)">
            Balance Final
          </span>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5 text-[11px] sm:text-[12px]">
          <div class="p-2 sm:p-2.5 rounded-xl border" style="background: var(--surface-2); border-color: var(--border)">
            <span class="text-[9px] sm:text-[10px] font-bold block mb-0.5 truncate" style="color: var(--success-text)">
              1. ENTRADA (DUEÑO)
            </span>
            <p class="font-extrabold text-[12.5px] sm:text-[13.5px] tabular-nums truncate">
              ${formatearMoneda(monto)}
            </p>
            <p class="text-[9px] sm:text-[9.5px] mt-0.5 truncate" style="color: var(--text-muted)">
              Reintegro 100%
            </p>
          </div>

          <div class="p-2 sm:p-2.5 rounded-xl border" style="background: var(--danger-bg); border-color: var(--danger-border)">
            <span class="text-[9px] sm:text-[10px] font-bold block mb-0.5 truncate" style="color: var(--danger-text)">
              2. SALIDA (BANCO)
            </span>
            <p class="font-extrabold text-[12.5px] sm:text-[13.5px] tabular-nums truncate" style="color: var(--danger-text)">
              − ${formatearMoneda(datosSalida.saldoPendiente)}
            </p>
            <p class="text-[9px] sm:text-[9.5px] mt-0.5 truncate" style="color: var(--text-muted)">
              Extingue crédito
            </p>
          </div>

          <div class="p-2 sm:p-2.5 rounded-xl border" style="background: var(--surface-2); border-color: var(--border)">
            <span class="text-[9px] sm:text-[10px] font-bold block mb-0.5 truncate" style="color: var(--info-text)">
              3. CUOTAS ABONADAS
            </span>
            <p class="font-extrabold text-[12.5px] sm:text-[13.5px] tabular-nums truncate">
              ${formatearMoneda(datosSalida.totalPagado)}
            </p>
            <p class="text-[9px] sm:text-[9.5px] mt-0.5 truncate" style="color: var(--text-muted)">
              ${mesSalida} cuotas pagadas
            </p>
          </div>

          <div class="p-2 sm:p-2.5 rounded-xl border" style="background: var(--warning-bg); border-color: var(--warning-border)">
            <span class="text-[9px] sm:text-[10px] font-bold block mb-0.5 truncate" style="color: var(--warning-text)">
              4. INTERESES (COSTO)
            </span>
            <p class="font-extrabold text-[12.5px] sm:text-[13.5px] tabular-nums truncate" style="color: var(--warning-text)">
              ${formatearMoneda(datosSalida.totalInteres)}
            </p>
            <p class="text-[9px] sm:text-[9.5px] mt-0.5 truncate" style="color: var(--text-muted)">
              Costo irrecuperable
            </p>
          </div>
        </div>
        ${
          datosSalida.costosAdicionales > 0
            ? `<p class="mt-2 text-[10px]" style="color: var(--text-subtle)">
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
