(function (espacio) {
  'use strict';

  const { obtenerIconoSvg } = espacio.iconos;
  let raizModal = null;

  /**
   * Construye el modal de guía financiera en el DOM y enlaza el cierre.
   */
  function inicializarModalGuia(contenedor) {
    contenedor.innerHTML = `
      <div id="capa-modal-guia" class="fixed inset-0 z-50 hidden items-center justify-center p-3 sm:p-4" style="background: var(--bg-backdrop)">
        <div role="dialog" aria-modal="true" aria-labelledby="titulo-modal-guia" class="max-w-[540px] w-full rounded-[14px] max-h-[90dvh] overflow-y-auto barra-desplazamiento" style="background: var(--bg-modal); border: 1px solid var(--border-control); box-shadow: var(--shadow-modal)">
          <div class="px-5 py-4 flex items-center justify-between" style="border-bottom: 1px solid var(--border-divider)">
            <div class="flex items-center gap-2.5">
              <span class="w-7 h-7 rounded-[7px] grid place-items-center" style="background: var(--bg-btn-tonal); color: var(--text-primary)">
                ${obtenerIconoSvg('ayuda', 'w-4 h-4')}
              </span>
              <h3 id="titulo-modal-guia" class="text-[15px] font-semibold" style="color: var(--text-primary)">Lógica financiera del anticrético</h3>
            </div>
            <button
              type="button"
              id="boton-cerrar-guia-x"
              class="btn-icono w-8 h-8 grid place-items-center"
              aria-label="Cerrar"
            >
              ${obtenerIconoSvg('cerrar', 'w-4 h-4')}
            </button>
          </div>

          <div class="p-5 space-y-4 text-[13px] leading-relaxed" style="color: var(--text-secondary)">
            <p>
              El anticrético con crédito bancario no es alquiler ni compra: es un <strong class="font-medium" style="color: var(--text-primary)">financiamiento de capital devuelto al 100%</strong>.
            </p>

            <div class="group-card-solid overflow-hidden">
              <div class="px-4 py-2.5 text-[12px] font-semibold" style="border-bottom: 1px solid var(--border-divider); color: var(--text-primary)">Cierre al desocupar</div>
              <div class="px-4 py-3 space-y-1.5 text-[12.5px]">
                <p><span class="font-mono-num mr-1.5" style="color: var(--text-subtle)">1.</span> El propietario te entrega el <strong class="font-medium" style="color: var(--text-primary)">100%</strong> del monto acordado.</p>
                <p><span class="font-mono-num mr-1.5" style="color: var(--text-subtle)">2.</span> Cancelas el saldo remanente que le debes al banco.</p>
                <p><span class="font-mono-num mr-1.5" style="color: var(--text-subtle)">3.</span> El sobrante es tu <strong class="font-medium" style="color: var(--success-text)">dinero neto recuperado</strong>.</p>
              </div>
            </div>

            <div class="rounded-[10px] p-4" style="background: var(--warning-bg); border: 1px solid var(--warning-border)">
              <h4 class="font-semibold text-[12.5px] mb-1" style="color: var(--warning-text)">
                Tu costo real de vivienda
              </h4>
              <p class="text-[12.5px]" style="color: var(--text-strong)">
                Son únicamente los <strong class="font-medium">intereses pagados al banco</strong>. Si los intereses mensuales son menores que el alquiler de mercado, <strong class="font-medium">estás ahorrando dinero cada mes</strong>.
              </p>
            </div>
          </div>

          <div class="px-5 py-3.5 flex justify-end" style="border-top: 1px solid var(--border-divider)">
            <button
              type="button"
              id="boton-cerrar-guia-entendido"
              class="btn-primario w-full sm:w-auto h-9 px-5"
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    `;

    raizModal = contenedor.querySelector('#capa-modal-guia');

    contenedor.querySelector('#boton-cerrar-guia-x').addEventListener('click', () => mostrarModalGuia(false));
    contenedor.querySelector('#boton-cerrar-guia-entendido').addEventListener('click', () => mostrarModalGuia(false));
    raizModal.addEventListener('click', (evento) => {
      if (evento.target === raizModal) {
        mostrarModalGuia(false);
      }
    });
    document.addEventListener('keydown', (evento) => {
      if (evento.key === 'Escape' && raizModal && raizModal.classList.contains('flex')) {
        mostrarModalGuia(false);
      }
    });
  }

  /**
   * Muestra u oculta el modal de guía financiera.
   */
  function mostrarModalGuia(abierto) {
    if (!raizModal) return;
    raizModal.classList.toggle('hidden', !abierto);
    raizModal.classList.toggle('flex', abierto);
  }

  espacio.modalGuia = {
    inicializarModalGuia,
    mostrarModalGuia,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
