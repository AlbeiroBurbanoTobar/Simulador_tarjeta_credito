import { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Lucide } from "@react-native-vector-icons/lucide";
import { estilosCampo } from "./Campo";
import Skeleton from "./Skeleton";
import { ANCHO_TABLETA, colores, RADIO, tipografia } from "../tema";

const TEXTOS = {
  cargando: "Cargando tasas de los bancos...",
  error: "No se pudieron cargar las tasas; ingrésala a mano",
  ok: "Elige un banco",
};

const describirTasa = (b) =>
  `${b.tasaMV.toFixed(4)} % M.V. (${b.tasaEA.toFixed(2)} % E.A.)`;

/**
 * Selector de banco: abre una lista con la tasa de cada entidad.
 * @param {{estado: "cargando"|"ok"|"error", bancos?: Array, banco: string, onChange: (banco: object) => void}} props
 */
const SelectorBanco = ({ estado, bancos = [], banco, onChange }) => {
  const [abierto, setAbierto] = useState(false);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const grande = width > ANCHO_TABLETA;
  const elegido = bancos.find((b) => b.nombre === banco);
  const texto = elegido ? `${elegido.nombre} — ${describirTasa(elegido)}` : TEXTOS[estado];
  const inactivo = estado !== "ok";
  const cerrar = () => setAbierto(false);

  return (
    <View>
      <Text style={estilosCampo.etiqueta}>Banco (opcional)</Text>
      <Pressable
        role="button"
        aria-label={`Banco: ${texto}`}
        aria-expanded={abierto}
        aria-busy={estado === "cargando"}
        disabled={inactivo}
        onPress={() => setAbierto(true)}
        style={[estilosCampo.campo, styles.selector]}
      >
        {estado === "cargando" ? (
          <Skeleton altoLinea={tipografia.cuerpo.lineHeight} style={styles.cargando} />
        ) : (
          <Text style={[styles.texto, inactivo && styles.inactivo]}>{texto}</Text>
        )}
        <Lucide name="chevron-down" size={18} color={colores.textoSuave} />
      </Pressable>

      <Modal visible={abierto} transparent animationType="fade" onRequestClose={cerrar}>
        <View style={[styles.capa, grande && styles.capaGrande]}>
          {/* Tocar fuera cierra la lista. No es un Pressable para que no reciba el foco */}
          <View
            style={StyleSheet.absoluteFill}
            onStartShouldSetResponder={() => true}
            onResponderRelease={cerrar}
            aria-hidden
          />
          <View style={[
              styles.panel,
              grande ? styles.panelGrande : { paddingBottom: 8 + insets.bottom },
            ]}>
            <View style={styles.encabezado}>
              <Text role="heading" style={styles.titulo}>
                Selecciona un banco
              </Text>
              <Pressable role="button" aria-label="Cerrar" onPress={cerrar} hitSlop={12}>
                <Lucide name="x" size={22} color={colores.texto} />
              </Pressable>
            </View>
            <FlatList
              data={bancos}
              keyExtractor={(b) => b.nombre}
              initialNumToRender={30}
              renderItem={({ item }) => (
                <Pressable
                  role="button"
                  aria-label={`${item.nombre}, ${describirTasa(item)}`}
                  aria-selected={item.nombre === banco}
                  onPress={() => {
                    onChange(item);
                    cerrar();
                  }}
                  style={({ pressed, hovered }) => [
                    styles.opcion,
                    (pressed || hovered || item.nombre === banco) && styles.opcionActiva,
                  ]}
                >
                  <View style={styles.datos}>
                    <Text style={tipografia.destacado}>{item.nombre}</Text>
                    <Text style={tipografia.nota}>{describirTasa(item)}</Text>
                  </View>
                  {item.nombre === banco && (
                    <Lucide name="check" size={18} color={colores.acento} />
                  )}
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  selector: { flexDirection: "row", alignItems: "center", gap: 8 },
  texto: { ...tipografia.cuerpo, flex: 1 },
  cargando: { flex: 1 },
  inactivo: { color: colores.textoTenue },
  capa: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.7)",
  },
  capaGrande: { justifyContent: "center" },
  panel: {
    width: "100%",
    maxWidth: 560,
    maxHeight: "80%",
    padding: 8,
    borderWidth: 1,
    borderColor: colores.borde,
    borderTopLeftRadius: RADIO,
    borderTopRightRadius: RADIO,
    backgroundColor: colores.tarjeta,
  },
  panelGrande: { borderRadius: RADIO },
  encabezado: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  titulo: tipografia.subtitulo,
  opcion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: RADIO,
  },
  opcionActiva: { backgroundColor: colores.elevado },
  datos: { flex: 1 },
});

export default SelectorBanco;
