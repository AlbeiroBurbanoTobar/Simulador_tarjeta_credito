import { Image, StyleSheet, Text, View } from "react-native";
import { ANCHO_PAGINA, tipografia } from "../tema";
import simbolo from "../../assets/logo-simbolo.png";

/**
 * Barra superior con el logo de la app.
 */
const Encabezado = () => (
  <View role="banner" style={styles.barra}>
    {/* El símbolo es decorativo: el nombre ya se lee en el texto */}
    <Image
      source={simbolo}
      style={styles.simbolo}
      aria-hidden
      importantForAccessibility="no"
    />
    <Text style={tipografia.destacado}>Simulador de Crédito</Text>
  </View>
);

const styles = StyleSheet.create({
  barra: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "center",
    gap: 12,
    width: "100%",
    maxWidth: ANCHO_PAGINA + 32,
    paddingTop: 24,
    paddingHorizontal: 16,
  },
  // El PNG mide 112 px, cuatro veces más: en web Expo no elige las variantes @2x y @3x
  simbolo: { width: 28, height: 28 },
});

export default Encabezado;
