import { Pressable, StyleSheet, Text } from "react-native";
import { colores, RADIO, tipografia } from "../tema";

/**
 * Botón: blanco para la acción principal, solo con borde para la secundaria.
 * @param {{titulo: string, icono?: React.ReactNode, secundario?: boolean, onPress: () => void}} props
 */
const Boton = ({ titulo, icono, secundario = false, onPress }) => (
  <Pressable
    role="button"
    onPress={onPress}
    style={({ pressed, hovered }) => [
      styles.boton,
      secundario ? styles.secundario : styles.principal,
      (pressed || hovered) && (secundario ? styles.secundarioActivo : styles.activo),
    ]}
  >
    {icono}
    <Text style={[tipografia.etiqueta, !secundario && styles.textoPrincipal]}>
      {titulo}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  boton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 44,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderRadius: RADIO,
  },
  principal: { borderColor: colores.texto, backgroundColor: colores.texto },
  activo: { opacity: 0.85 },
  secundario: { borderColor: colores.bordeFuerte },
  secundarioActivo: { backgroundColor: colores.elevado },
  textoPrincipal: { color: colores.lienzo },
});

export default Boton;
