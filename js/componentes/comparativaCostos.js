(function (espacio) {
  'use strict';

  const { formatearMoneda } = espacio.motorFinanciero;

  /**
   * Genera el HTML del comparador visual de costos acumulados hasta la salida.
   */
  function renderizarComparativaCostos(datosSalida, mesSalida) {
    const maximo = Math.max(datosSalida.costoTotalAlquiler, datosSalida.costoTotalAnticretico, 1);
    const filas = [
      { etiqueta: 'Alquilar', valor: datosSalida.costoTotalAlquiler, color: 'bg-slate-500' },
      { etiqueta: 'Anticrético', valor: datosSalida.costoTotalAnticretico, color: 'bg-emerald-500' },
    ];

    const htmlFilas = filas
      .map(
        (fila) => `
        <div>
          <div class="flex items-center justify-between mb-1 text-[10.5px] sm:text-[11px]">
            <span style="color: var(--text-muted)">${fila.etiqueta}</span>
            <strong class="tabular-nums">${formatearMoneda(fila.valor)}</strong>
          </div>
          <div class="h-2 rounded-full bg-[var(--surface-3)] overflow-hidden">
            <div class="${fila.color} h-full rounded-full transition-all duration-300" style="width: ${(fila.valor / maximo) * 100}%"></div>
          </div>
        </div>
      `
      )
      .join('');

    return `
      <section class="panel-tarjeta p-3.5 sm:p-4 h-full">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h2 class="text-[11.5px] sm:text-[12px] font-bold flex items-center gap-1.5">
              <i class="fa-solid fa-scale-balanced text-[11px]" style="color: var(--info-text)"></i>
              Costo acumulado hasta la salida
            </h2>
            <p class="text-[9.5px] mt-0.5" style="color: var(--text-subtle)">Misma permanencia: ${mesSalida} meses</p>
          </div>
        </div>
        <div class="space-y-3">
          ${htmlFilas}
        </div>
        <p class="mt-3 pt-2 border-t text-[10px] leading-snug" style="border-color: var(--border); color: var(--text-subtle)">
          Anticrético = intereses del crédito + costos adicionales. El capital amortizado no se contabiliza como costo.
        </p>
      </section>
    `;
  }

  espacio.comparativaCostos = {
    renderizarComparativaCostos,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
