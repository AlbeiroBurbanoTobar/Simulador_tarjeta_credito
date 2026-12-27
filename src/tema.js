import { Platform } from "react-native";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono/400Regular";

// Sistema visual definido en DESIGN.md. La profundidad se da con el brillo de
// las superficies y con bordes, sin sombras, y el índigo es el único color.
export const colores = {
  lienzo: "#0a0a0a",
  tarjeta: "#141414",
  elevado: "#1e1e1e",
  borde: "#313131",
  bordeFuerte: "#454545",
  texto: "#ffffff",
  textoSuave: "#a7a7a7",
  textoTenue: "#7c7c7c",
  acento: "#6798ff",
};

// Archivos de fuente que carga App.js
export const archivosFuentes = {
  Inter_400Regular,
  Inter_500Medium,
  JetBrainsMono_400Regular,
};

// En web se agregan fuentes de respaldo mientras cargan las propias
const familia = (nombre, respaldo) =>
  Platform.select({ web: `${nombre}, ${respaldo}`, default: nombre });

const inter = familia("Inter_400Regular", "system-ui, sans-serif");
const interMedia = familia("Inter_500Medium", "system-ui, sans-serif");
const mono = familia("JetBrainsMono_400Regular", "ui-monospace, monospace");

export const tipografia = {
  // Rótulos en mayúsculas: se leen como metadatos, no como texto
  rotulo: {
    fontFamily: mono,
    fontSize: 12,
    lineHeight: 17,
    letterSpacing: 0.85,
    textTransform: "uppercase",
    color: colores.textoSuave,
  },
  nota: {
    fontFamily: inter,
    fontSize: 14,
    lineHeight: 22,
    letterSpacing: -0.25,
    color: colores.textoSuave,
  },
  cuerpo: {
    fontFamily: inter,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: -0.25,
    color: colores.texto,
  },
  etiqueta: {
    fontFamily: interMedia,
    fontSize: 14,
    lineHeight: 22,
    letterSpacing: -0.25,
    color: colores.texto,
  },
  destacado: {
    fontFamily: interMedia,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: -0.25,
    color: colores.texto,
  },
  subtitulo: {
    fontFamily: interMedia,
    fontSize: 24,
    lineHeight: 31,
    letterSpacing: -0.6,
    color: colores.texto,
  },
  titulo: {
    fontFamily: interMedia,
    fontSize: 40,
    lineHeight: 48,
    letterSpacing: -0.84,
    color: colores.texto,
  },
  portada: {
    fontFamily: interMedia,
    fontSize: 56,
    lineHeight: 64,
    letterSpacing: -1.74,
    color: colores.texto,
  },
};

export const RADIO = 8;
export const RADIO_ETIQUETA = 4;

export const estiloTarjeta = {
  width: "100%",
  borderWidth: 1,
  borderColor: colores.elevado,
  borderRadius: RADIO,
  backgroundColor: colores.tarjeta,
};

export const ANCHO_PAGINA = 1200;
// Anchos a partir de los que cambia el diseño
export const ANCHO_TABLETA = 768;
export const ANCHO_ESCRITORIO = 1024;
