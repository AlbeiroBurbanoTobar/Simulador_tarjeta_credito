import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/**
 * Indica si el sistema pide reducir las animaciones.
 */
export const useReducirMovimiento = () => {
  const [reducir, setReducir] = useState(false);

  useEffect(() => {
    let activo = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((valor) => activo && setReducir(Boolean(valor)))
      .catch(() => {});
    const suscripcion = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      setReducir
    );

    return () => {
      activo = false;
      suscripcion?.remove();
    };
  }, []);

  return reducir;
};
