import { Pressable, StyleSheet, Text } from "react-native";
import { colores, fuente } from "../tema";

/**
 * Botón del formulario.
 * @param {{titulo: string, icono?: React.ReactNode, secundario?: boolean, onPress: () => void}} props
 */
const Boton = ({ titulo, icono, secundario = false, onPress }) => (
  <Pressable
    role="button"
    onPress={onPress}
    style={({ pressed, hovered }) => [
      styles.boton,
      secundario && styles.secundario,
      (pressed || hovered) && (secundario ? styles.secundarioActivo : styles.activo),
    ]}
  >
    {icono}
    <Text style={styles.texto}>{titulo}</Text>
  </Pressable>
);

const styles = StyleSheet.create({
  boton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: 44,
    padding: 10,
    borderRadius: 5,
    backgroundColor: colores.acento,
  },
  activo: { backgroundColor: colores.acentoClaro },
  secundario: { backgroundColor: colores.borde },
  secundarioActivo: { backgroundColor: colores.bordeClaro },
  texto: { fontFamily: fuente, fontSize: 16, color: colores.texto },
});

export default Boton;
