import { StyleSheet, Text, View } from "react-native";
import Boton from "./Boton";
import { URL_PRIVACIDAD } from "./Footer";
import { ANCHO_PAGINA, colores, tipografia } from "../tema";

/**
 * Aviso que pide permiso para usar las cookies de estadísticas (solo web).
 * Las dos opciones tienen el mismo peso visual.
 * @param {{onDecidir: (acepta: boolean) => void}} props
 */
const AvisoCookies = ({ onDecidir }) => (
  <View role="region" aria-label="Aviso de cookies" style={styles.aviso}>
    <View style={styles.contenido}>
      <Text style={[tipografia.nota, styles.texto]}>
        ¿Autorizas el uso de cookies de Google Analytics para saber cómo se usa el
        simulador y mejorarlo? El monto exacto no se envía. Puedes cambiar tu decisión en
        el pie de página.{" "}
        <Text
          role="link"
          href={URL_PRIVACIDAD}
          hrefAttrs={{ target: "_blank", rel: "noopener noreferrer" }}
          style={styles.enlace}
        >
          Más información
        </Text>
      </Text>
      <View style={styles.acciones}>
        <Boton titulo="Rechazar" secundario onPress={() => onDecidir(false)} />
        <Boton titulo="Aceptar" secundario onPress={() => onDecidir(true)} />
      </View>
    </View>
  </View>
);

const styles = StyleSheet.create({
  aviso: {
    padding: 16,
    borderTopWidth: 1,
    borderColor: colores.borde,
    backgroundColor: colores.tarjeta,
  },
  contenido: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    alignSelf: "center",
    gap: 16,
    width: "100%",
    maxWidth: ANCHO_PAGINA,
  },
  texto: { flexGrow: 1, flexShrink: 1, flexBasis: 320 },
  enlace: { color: colores.acento, textDecorationLine: "underline" },
  acciones: { flexDirection: "row", flexGrow: 1, flexBasis: 240, maxWidth: 400, gap: 8 },
});

export default AvisoCookies;
