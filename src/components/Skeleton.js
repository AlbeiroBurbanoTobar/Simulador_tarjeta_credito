import { useEffect, useState } from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";
import { useReducirMovimiento } from "../hooks/useReducirMovimiento";
import { colores, RADIO_ETIQUETA, tipografia } from "../tema";

const DURACION = 800;

/**
 * Barras que laten en el lugar de un texto mientras cargan los datos. Cada una
 * ocupa el alto de una línea, para que la página no salte al llegar el texto.
 * Los lectores de pantalla no las leen.
 * @param {{lineas?: number, altoLinea?: number, style?: object}} props
 */
const Skeleton = ({ lineas = 1, altoLinea = tipografia.nota.lineHeight, style }) => {
  const reducirMovimiento = useReducirMovimiento();
  const [opacidad] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reducirMovimiento) return undefined;

    const latir = (toValue) =>
      Animated.timing(opacidad, {
        toValue,
        duration: DURACION,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: Platform.OS !== "web",
      });
    const animacion = Animated.loop(Animated.sequence([latir(0.4), latir(1)]));
    animacion.start();

    return () => {
      animacion.stop();
      opacidad.setValue(1);
    };
  }, [opacidad, reducirMovimiento]);

  return (
    <Animated.View
      testID="skeleton"
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      style={[style, { opacity: opacidad }]}
    >
      {Array.from({ length: lineas }, (_, i) => (
        <View key={i} style={[styles.linea, { height: altoLinea }]}>
          {/* La última línea es más corta, como al final de un párrafo */}
          <View style={[styles.barra, i === lineas - 1 && styles.barraCorta]} />
        </View>
      ))}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  linea: { justifyContent: "center" },
  barra: { height: 12, borderRadius: RADIO_ETIQUETA, backgroundColor: colores.borde },
  barraCorta: { width: "60%" },
});

export default Skeleton;
