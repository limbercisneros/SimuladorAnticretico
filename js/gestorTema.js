(function (espacio) {
  'use strict';

  const CLAVE_TEMA = 'preferencia_tema';

  /**
   * Obtiene el tema almacenado en localStorage o retorna 'dark' por defecto.
   */
  function obtenerTemaActual() {
    return localStorage.getItem(CLAVE_TEMA) || localStorage.getItem('theme_pref') || 'dark';
  }

  /**
   * Aplica el tema indicado al documento HTML y lo persiste.
   */
  function aplicarTema(tema) {
    const temaNormalizado = tema === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', temaNormalizado);
    localStorage.setItem(CLAVE_TEMA, temaNormalizado);
    return temaNormalizado;
  }

  /**
   * Alterna entre modo oscuro y claro, retornando el nuevo tema activo.
   */
  function alternarTema() {
    const temaActual = obtenerTemaActual();
    const siguienteTema = temaActual === 'dark' ? 'light' : 'dark';
    return aplicarTema(siguienteTema);
  }

  /**
   * Inicializa el tema visual al arrancar la aplicación.
   */
  function inicializarTema() {
    return aplicarTema(obtenerTemaActual());
  }

  espacio.gestorTema = {
    obtenerTemaActual,
    aplicarTema,
    alternarTema,
    inicializarTema,
  };
})(window.SimuladorAnticretico = window.SimuladorAnticretico || {});
