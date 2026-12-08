(function (espacio) {
  'use strict';

  const { formatearMoneda } = espacio.motorFinanciero;
  const { obtenerIconoSvg } = espacio.iconos;
  const { atributoMontoRecortable } = espacio.gestorMontos;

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
        (fila) => {
          const textoMonto = formatearMoneda(fila.valor);
          return `
        <div class="min-w-0">
          <div class="flex items-center justify-between gap-2 mb-1.5 text-[14px] font-semibold">
            <span class="shrink-0" style="color: var(--text-muted)">${fila.etiqueta}</span>
            <strong ${atributoMontoRecortable(textoMonto)} class="tabular-nums font-bold whitespace-nowrap truncate">${textoMonto}</strong>
          </div>
          <div class="h-2.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
            <div class="${fila.color} h-full rounded-full transition-all duration-300" style="width: ${(fila.valor / maximo) * 100}%"></div>
          </div>
        </div>
      `;
        }
      )
      .join('');

    return `
      <section class="panel-tarjeta p-4 sm:p-5 h-full flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-3">
            <div>
              <h2 class="text-[15.5px] sm:text-[16px] font-extrabold flex items-center gap-2 leading-snug">
                ${obtenerIconoSvg('balanza', 'w-4 h-4', 'color: var(--info-text)')}
                <span>Costo acumulado hasta la salida</span>
              </h2>
              <p class="text-[12.5px] font-medium mt-0.5" style="color: var(--text-subtle)">Misma permanencia: <strong>${mesSalida} meses</strong></p>
            </div>
          </div>
          <div class="space-y-3">
            ${htmlFilas}
          </div>
        </div>
        <p class="mt-3 pt-3 border-t text-[12.5px] font-medium leading-snug" style="border-color: var(--border); color: var(--text-subtle)">
          Anticrético = <strong>intereses del crédito + costos adicionales</strong>. El capital amortizado no se contabiliza como costo.
        </p>
      </section>
    `;
  }

  espacio.comparativaCostos = {
    renderizarComparativaCostos,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
