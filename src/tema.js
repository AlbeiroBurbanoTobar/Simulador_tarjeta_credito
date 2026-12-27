import { Platform } from "react-native";

export const colores = {
  fondo: "#1e1e1e",
  tarjeta: "#2a2a2a",
  campo: "#333",
  borde: "#444",
  bordeClaro: "#555",
  texto: "#fff",
  textoSuave: "#d3d3d3",
  textoTenue: "#999",
  textoInactivo: "#888",
  acento: "#6a5acd",
  acentoClaro: "#7d6ccf",
  error: "#e06c75",
  aviso: "#e5c07b",
};

// En web se usa Roboto (se carga en public/index.html); en móvil, la fuente del sistema
export const fuente = Platform.select({ web: "Roboto, sans-serif", default: undefined });

export const fuenteMono = Platform.select({
  web: "Consolas, monospace",
  ios: "Menlo",
  default: "monospace",
});

export const estiloTarjeta = {
  width: "100%",
  padding: 20,
  backgroundColor: colores.tarjeta,
  borderRadius: 10,
  boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.5)",
};

// Ancho a partir del cual se usa el diseño de pantalla grande
export const ANCHO_ESCRITORIO = 768;
