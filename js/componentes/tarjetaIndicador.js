(function (espacio) {
  'use strict';

  const ESTILOS_POR_TIPO = {
    predeterminado: { color: 'var(--text)', borde: 'var(--border)' },
    advertencia: { color: 'var(--warning-text)', borde: 'var(--warning-border)' },
    informativo: { color: 'var(--info-text)', borde: 'var(--info-border)' },
    peligro: { color: 'var(--danger-text)', borde: 'var(--danger-border)' },
  };

  /**
   * Genera el HTML de una tarjeta de indicador clave (KPI).
   */
  function renderizarTarjetaIndicador({ icono, etiqueta, valor, pista, tipoColor = 'predeterminado' }) {
    const estilo = ESTILOS_POR_TIPO[tipoColor] || ESTILOS_POR_TIPO.predeterminado;

    return `
      <div class="panel-tarjeta p-3 sm:p-3.5 flex flex-col justify-between">
        <div class="flex items-center justify-between text-[10.5px] sm:text-[11px] font-semibold" style="color: var(--text-muted)">
          <span class="truncate">${etiqueta}</span>
          <i class="${icono} text-[10.5px] shrink-0 ml-1" style="color: ${estilo.color}"></i>
        </div>
        <p class="text-[16px] sm:text-[18px] font-extrabold mt-1 tabular-nums leading-tight tracking-tight" style="color: ${estilo.color}">
          ${valor}
        </p>
        <p class="text-[9.5px] sm:text-[10px] mt-1 leading-snug" style="color: var(--text-subtle)">
          ${pista}
        </p>
      </div>
    `;
  }

  espacio.tarjetaIndicador = {
    renderizarTarjetaIndicador,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
