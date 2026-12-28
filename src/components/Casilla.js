import { Pressable, StyleSheet, Text, View } from "react-native";
import { Lucide } from "@react-native-vector-icons/lucide";
import { colores, RADIO_ETIQUETA, tipografia } from "../tema";

/**
 * Casilla de verificación con etiqueta y una nota que la explica.
 * @param {{etiqueta: string, nota: string, marcada: boolean, onChange: (marcada: boolean) => void}} props
 */
const Casilla = ({ etiqueta, nota, marcada, onChange }) => (
  <View>
    <Pressable
      role="checkbox"
      aria-checked={marcada}
      aria-label={etiqueta}
      onPress={() => onChange(!marcada)}
      // Solo web: Pressable responde a Enter, pero una casilla se marca con espacio
      onKeyDown={(e) => {
        if (e.key !== " ") return;
        e.preventDefault();
        if (!e.repeat) onChange(!marcada);
      }}
      style={styles.fila}
    >
      <View style={[styles.cuadro, marcada && styles.cuadroMarcado]}>
        {marcada && <Lucide name="check" size={14} color={colores.lienzo} />}
      </View>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
    </Pressable>
    <Text style={tipografia.nota}>{nota}</Text>
  </View>
);

const styles = StyleSheet.create({
  fila: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 44 },
  cuadro: {
    alignItems: "center",
    justifyContent: "center",
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: colores.textoTenue,
    borderRadius: RADIO_ETIQUETA,
    backgroundColor: colores.lienzo,
  },
  cuadroMarcado: { borderColor: colores.acento, backgroundColor: colores.acento },
  etiqueta: { ...tipografia.etiqueta, flex: 1 },
});

export default Casilla;
