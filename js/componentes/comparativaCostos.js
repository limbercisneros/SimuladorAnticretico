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
      { etiqueta: 'Alquilar', valor: datosSalida.costoTotalAlquiler, fondo: 'rgba(255, 255, 255, 0.36)' },
      { etiqueta: 'Anticrético', valor: datosSalida.costoTotalAnticretico, fondo: 'var(--accent-blue-hover)' },
    ];

    const htmlFilas = filas
      .map((fila) => {
        const textoMonto = formatearMoneda(fila.valor);
        return `
        <div class="px-5 py-3.5 min-w-0" style="border-top: 1px solid var(--border-divider)">
          <div class="flex items-center justify-between gap-2 mb-2 text-[13px]">
            <span class="font-medium shrink-0" style="color: var(--text-secondary)">${fila.etiqueta}</span>
            <strong ${atributoMontoRecortable(textoMonto)} class="tabular-nums font-semibold whitespace-nowrap truncate" style="color: var(--text-primary)">${textoMonto}</strong>
          </div>
          <div class="h-1.5 rounded-full overflow-hidden" style="background: var(--bg-track)">
            <div class="h-full rounded-full transition-all duration-300" style="width: ${(fila.valor / maximo) * 100}%; background: ${fila.fondo}"></div>
          </div>
        </div>
      `;
      })
      .join('');

    return `
      <section class="group-card h-full flex flex-col justify-between overflow-hidden">
        <div>
          <div class="px-5 pt-5 pb-3.5">
            <h2 class="text-[13.5px] font-semibold flex items-center gap-2 leading-snug" style="color: var(--text-primary)">
              ${obtenerIconoSvg('balanza', 'w-4 h-4', 'color: var(--text-muted)')}
              <span>Costo acumulado hasta la salida</span>
            </h2>
            <p class="text-[12px] mt-0.5" style="color: var(--text-muted)">Misma permanencia: ${mesSalida} meses</p>
          </div>
          ${htmlFilas}
        </div>
        <div class="px-5 py-3 text-[11.5px] leading-snug" style="border-top: 1px solid var(--border-divider); background: var(--bg-group-solid); color: var(--text-muted)">
          Anticrético = intereses del crédito + costos adicionales. El capital amortizado no es costo.
        </div>
      </section>
    `;
  }

  espacio.comparativaCostos = {
    renderizarComparativaCostos,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
