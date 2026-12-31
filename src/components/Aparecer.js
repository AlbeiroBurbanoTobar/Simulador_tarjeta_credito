import { useEffect, useState } from "react";
import { Animated, Easing, Platform } from "react-native";

const DURACION = 600;
const DESPLAZAMIENTO = 24;

/**
 * Muestra su contenido con un fundido mientras sube a su lugar. Se repite cada
 * vez que cambia `clave`.
 * @param {{clave: any, reducirMovimiento: boolean, children: React.ReactNode}} props
 */
const Aparecer = ({ clave, reducirMovimiento, children }) => {
  const [avance] = useState(() => new Animated.Value(reducirMovimiento ? 1 : 0));

  useEffect(() => {
    if (reducirMovimiento) {
      avance.setValue(1);
      return undefined;
    }

    avance.setValue(0);
    const animacion = Animated.timing(avance, {
      toValue: 1,
      duration: DURACION,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== "web",
    });
    animacion.start();

    return () => animacion.stop();
  }, [avance, clave, reducirMovimiento]);

  const translateY = avance.interpolate({
    inputRange: [0, 1],
    outputRange: [DESPLAZAMIENTO, 0],
  });

  return (
    <Animated.View style={{ opacity: avance, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
};

export default Aparecer;
