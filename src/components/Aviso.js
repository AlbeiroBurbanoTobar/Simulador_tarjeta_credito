import { StyleSheet, Text, View } from "react-native";
import { Lucide } from "@react-native-vector-icons/lucide";
import { colores, RADIO, tipografia } from "../tema";

/**
 * Mensaje de error o advertencia. Se distingue por el icono y el borde, no por
 * un color propio, porque el diseño solo usa un color de acento.
 * @param {{icono: string, texto: string}} props
 */
const Aviso = ({ icono, texto }) => (
  <View style={styles.aviso}>
    <Lucide name={icono} size={18} color={colores.acento} style={styles.icono} />
    <Text style={styles.texto}>{texto}</Text>
  </View>
);

const styles = StyleSheet.create({
  aviso: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: colores.bordeFuerte,
    borderRadius: RADIO,
    backgroundColor: colores.elevado,
  },
  icono: { marginTop: 2 },
  texto: { ...tipografia.nota, flex: 1, color: colores.texto },
});

export default Aviso;
