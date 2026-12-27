/**
 * Estadísticas de uso y errores en Google Analytics 4, para la web.
 */
const ID = process.env.EXPO_PUBLIC_GA_ID;
// Google Analytics recorta los textos a 100 caracteres
const LARGO_MAXIMO = 100;

let activo = false;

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

/**
 * Carga Google Analytics. Sin ID o en desarrollo no hace nada.
 */
export const iniciarAnalitica = () => {
  if (activo || !ID || __DEV__) return;
  activo = true;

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
