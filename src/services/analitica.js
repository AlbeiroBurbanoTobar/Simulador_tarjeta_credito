/**
 * Estadísticas de uso. En iOS y Android no se envía nada: Google Analytics para
 * móvil necesita módulos nativos de Firebase, que no funcionan en Expo Go.
 * La versión web está en analitica.web.js y exporta lo mismo.
 */
export const hayAnalitica = false;
export const leerPermiso = () => null;
export const guardarPermiso = () => {};
export const iniciarAnalitica = () => {};
export const registrarEvento = () => {};
export const registrarError = () => {};
