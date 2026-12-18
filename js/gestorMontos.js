(function (espacio) {
  'use strict';

  const { escaparHtml } = espacio.motorFinanciero;

  let elementoTooltip = null;
  let objetivoActivo = null;

  function asegurarTooltip() {
    if (elementoTooltip) return elementoTooltip;
    elementoTooltip = document.createElement('div');
    elementoTooltip.id = 'tooltip-monto-completo';
    elementoTooltip.role = 'tooltip';
    elementoTooltip.className =
      'fixed z-[70] pointer-events-none px-3 py-1.5 rounded-[8px] text-[12px] font-semibold tabular-nums transition-opacity duration-150 opacity-0 hidden';
    elementoTooltip.style.background = 'var(--bg-modal)';
    elementoTooltip.style.border = '1px solid var(--border-control)';
    elementoTooltip.style.boxShadow = 'var(--shadow-modal)';
    elementoTooltip.style.color = 'var(--text-primary)';
    document.body.appendChild(elementoTooltip);
    return elementoTooltip;
  }

  function estaRecortado(elemento) {
    return elemento && elemento.scrollWidth > elemento.clientWidth + 1;
  }

  function posicionarTooltip(elemento) {
    const tooltip = asegurarTooltip();
    const rectObjetivo = elemento.getBoundingClientRect();

    tooltip.classList.remove('hidden');
    tooltip.classList.remove('opacity-0');
    tooltip.classList.add('opacity-100');

    const rectTooltip = tooltip.getBoundingClientRect();
    const margen = 8;

    let izquierda = rectObjetivo.left + rectObjetivo.width / 2 - rectTooltip.width / 2;
    izquierda = Math.max(margen, Math.min(izquierda, window.innerWidth - rectTooltip.width - margen));

    let arriba = rectObjetivo.top - rectTooltip.height - 8;
    if (arriba < margen) {
      arriba = rectObjetivo.bottom + 8;
    }

    tooltip.style.left = `${Math.round(izquierda)}px`;
    tooltip.style.top = `${Math.round(arriba)}px`;
  }

  function mostrarTooltip(elemento) {
    const textoCompleto = elemento.getAttribute('data-monto-completo');
    if (!textoCompleto || !estaRecortado(elemento)) return;

    const tooltip = asegurarTooltip();
    tooltip.textContent = textoCompleto;
    objetivoActivo = elemento;
    posicionarTooltip(elemento);
  }

  function ocultarTooltip() {
    if (!elementoTooltip) return;
    objetivoActivo = null;
    elementoTooltip.classList.add('opacity-0');
    elementoTooltip.classList.add('hidden');
    elementoTooltip.classList.remove('opacity-100');
  }

  /**
   * Genera el atributo y clases para montos largos con truncado y tooltip completo.
   */
  function atributoMontoRecortable(textoCompleto) {
    return `data-monto-completo="${escaparHtml(textoCompleto)}"`;
  }

  /**
   * Inicializa los escuchadores globales (hover en escritorio y toque en móvil).
   */
  function inicializarTooltipMontos() {
    asegurarTooltip();

    document.addEventListener(
      'mouseenter',
      (evento) => {
        if (!(evento.target instanceof Element)) return;
        const objetivo = evento.target.closest('[data-monto-completo]');
        if (objetivo) {
          mostrarTooltip(objetivo);
        }
      },
      true
    );

    document.addEventListener(
      'mouseleave',
      (evento) => {
        if (!(evento.target instanceof Element)) return;
        const objetivo = evento.target.closest('[data-monto-completo]');
        if (objetivo && objetivo === objetivoActivo) {
          ocultarTooltip();
        }
      },
      true
    );

    document.addEventListener('click', (evento) => {
      if (!(evento.target instanceof Element)) {
        ocultarTooltip();
        return;
      }
      const objetivo = evento.target.closest('[data-monto-completo]');
      if (!objetivo) {
        ocultarTooltip();
        return;
      }
      if (!estaRecortado(objetivo)) {
        ocultarTooltip();
        return;
      }
      if (objetivo === objetivoActivo) {
        ocultarTooltip();
      } else {
        mostrarTooltip(objetivo);
      }
    });

    window.addEventListener('scroll', ocultarTooltip, true);
    window.addEventListener('resize', ocultarTooltip);
  }

  espacio.gestorMontos = {
    atributoMontoRecortable,
    inicializarTooltipMontos,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
