/**
 * Estadísticas de uso y errores en Google Analytics 4, para la web.
 * Solo se carga si la persona lo autoriza en el aviso de cookies.
 */
const ID = process.env.EXPO_PUBLIC_GA_ID;
// Google Analytics recorta los textos a 100 caracteres
const LARGO_MAXIMO = 100;

const CLAVE_PERMISO = "permiso_estadisticas";

let cargado = false;
let activo = false;

/** Indica si hay estadísticas que autorizar: no las hay sin ID ni en desarrollo. */
export const hayAnalitica = Boolean(ID) && !__DEV__;

/**
 * Lee la decisión guardada en el navegador.
 * @returns {boolean|null} null si todavía no ha decidido.
 */
export const leerPermiso = () => {
  try {
    return JSON.parse(window.localStorage.getItem(CLAVE_PERMISO))?.acepta ?? null;
  } catch {
    return null;
  }
};

// gtag.js solo reconoce el objeto arguments, no un arreglo
function gtag() {
  window.dataLayer.push(arguments);
}

/**
 * Registra una acción del usuario. No incluir datos personales ni montos exactos.
 */
export const registrarEvento = (nombre, parametros = {}) => {
  if (activo) gtag("event", nombre, parametros);
};

/**
 * Registra un error. `origen` indica qué parte de la app falló.
 */
export const registrarError = (error, origen, fatal = false) =>
  registrarEvento("exception", {
    description: `${origen}: ${error?.message ?? error}`.slice(0, LARGO_MAXIMO),
    fatal,
  });

const cargarGoogleAnalytics = () => {
  cargado = true;

  window.dataLayer = window.dataLayer || [];
  // Solo estadísticas: nada de publicidad
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "granted",
  });
  gtag("js", new Date());
  // La visita a la página se registra con esta configuración
  gtag("config", ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ID)}`;
  document.head.appendChild(script);

  window.addEventListener("error", (e) =>
    registrarError(e.error ?? e.message, "web", true)
  );
  window.addEventListener("unhandledrejection", (e) => registrarError(e.reason, "promesa"));
};

const borrarCookies = () => {
  const { hostname } = window.location;
  document.cookie
    .split("; ")
    .map((cookie) => cookie.split("=")[0])
    .filter((nombre) => nombre === "_ga" || nombre.startsWith("_ga_"))
    .forEach((nombre) => {
      const vencida = `${nombre}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
      document.cookie = vencida;
      document.cookie = `${vencida}; domain=${hostname}`;
    });
};

const aplicarPermiso = (acepta) => {
  activo = acepta;
  // Interruptor de Google: detiene también lo que gtag envía por su cuenta
  window[`ga-disable-${ID}`] = !acepta;
  if (!acepta) borrarCookies();
  else if (!cargado) cargarGoogleAnalytics();
};

/**
 * Guarda la decisión, con su fecha, y la aplica de inmediato.
 * @param {boolean} acepta
 */
export const guardarPermiso = (acepta) => {
  if (!hayAnalitica) return;
  try {
    window.localStorage.setItem(
      CLAVE_PERMISO,
      JSON.stringify({ acepta, fecha: new Date().toISOString() })
    );
  } catch {
    // Sin almacenamiento, la decisión vale solo para esta visita
  }
  aplicarPermiso(acepta);
};

/**
 * Al abrir la página, carga Google Analytics si ya estaba autorizado.
 */
export const iniciarAnalitica = () => {
  if (hayAnalitica && leerPermiso()) aplicarPermiso(true);
};
