import { useEffect, useMemo } from "react";
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from "react-native";
import { useReducirMovimiento } from "../hooks/useReducirMovimiento";

// Menos partículas que en web: aquí cada una es una vista nativa
const CANTIDAD_PARTICULAS = 35;

const crearParticula = (id) => ({
  id,
  x: Math.random(),
  y: Math.random(),
  radio: Math.random() * 6 + 2,
  dx: (Math.random() - 0.5) * 240,
  dy: (Math.random() - 0.5) * 240,
  duracion: 15000 + Math.random() * 15000,
  avance: new Animated.Value(0),
});

/**
 * Fondo animado con partículas grises que flotan lentamente (iOS y Android).
 * La versión web está en ParticlesBackground.web.js.
 */
const ParticlesBackground = () => {
  const { width, height } = useWindowDimensions();
  const reducirMovimiento = useReducirMovimiento();
  const particulas = useMemo(
    () => Array.from({ length: CANTIDAD_PARTICULAS }, (_, i) => crearParticula(i)),
    []
  );

  useEffect(() => {
    if (reducirMovimiento) return undefined;

    const animaciones = particulas.map(({ avance, duracion }) => {
      const mover = (toValue) =>
        Animated.timing(avance, {
          toValue,
          duration: duracion,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        });
      return Animated.loop(Animated.sequence([mover(1), mover(0)]));
    });
    animaciones.forEach((a) => a.start());

    return () => animaciones.forEach((a) => a.stop());
  }, [particulas, reducirMovimiento]);

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.fondo]}
      aria-hidden
      importantForAccessibility="no-hide-descendants"
    >
      {particulas.map(({ id, x, y, radio, dx, dy, avance }) => (
        <Animated.View
          key={id}
          style={[
            styles.particula,
            {
              left: x * width,
              top: y * height,
              width: radio * 2,
              height: radio * 2,
              borderRadius: radio,
              transform: [
                { translateX: Animated.multiply(avance, dx) },
                { translateY: Animated.multiply(avance, dy) },
              ],
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  fondo: { overflow: "hidden", pointerEvents: "none" },
  particula: { position: "absolute", backgroundColor: "rgba(90, 90, 90, 0.8)" },
});

export default ParticlesBackground;
