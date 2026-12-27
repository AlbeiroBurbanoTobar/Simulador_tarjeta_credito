import { StyleSheet, useWindowDimensions, View } from "react-native";
import { colores } from "../tema";

const CELDA = 48;

const posiciones = (largo) =>
  Array.from({ length: Math.ceil(largo / CELDA) }, (_, i) => i * CELDA);

/**
 * Cuadrícula tenue y fija detrás del contenido, como papel milimetrado.
 */
const FondoCuadricula = () => {
  const { width, height } = useWindowDimensions();

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.fondo]}
      aria-hidden
      importantForAccessibility="no-hide-descendants"
    >
      {posiciones(width).map((left) => (
        <View key={`v${left}`} style={[styles.linea, styles.vertical, { left }]} />
      ))}
      {posiciones(height).map((top) => (
        <View key={`h${top}`} style={[styles.linea, styles.horizontal, { top }]} />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  fondo: { overflow: "hidden", pointerEvents: "none" },
  linea: { position: "absolute", backgroundColor: colores.elevado, opacity: 0.7 },
  vertical: { top: 0, bottom: 0, width: 1 },
  horizontal: { left: 0, right: 0, height: 1 },
});

export default FondoCuadricula;
