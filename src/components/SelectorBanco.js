import { useState } from "react";
import {
  FlatList,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Lucide } from "@react-native-vector-icons/lucide";
import { estilosCampo } from "./Campo";
import Skeleton from "./Skeleton";
import { ANCHO_TABLETA, colores, RADIO, tipografia } from "../tema";
import { buscarBancos } from "../utils/buscar";

const TEXTOS = {
  cargando: "Cargando tasas de los bancos...",
  error: "No se pudieron cargar las tasas; ingrésala a mano",
  ok: "Elige un banco",
};

// Espacio al final de la lista mientras se busca, como parte del alto de la
// pantalla: permite deslizar los últimos resultados por encima del teclado
const ESPACIO_TECLADO = 0.45;

const describirTasa = (b) =>
  `${b.tasaMV.toFixed(4)} % M.V. (${b.tasaEA.toFixed(2)} % E.A.)`;

/**
 * Selector de banco: abre una lista con la tasa de cada entidad y un buscador
 * que la filtra mientras se escribe.
 * @param {{estado: "cargando"|"ok"|"error", bancos?: Array, banco: string, onChange: (banco: object) => void}} props
 */
const SelectorBanco = ({ estado, bancos = [], banco, onChange }) => {
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [buscando, setBuscando] = useState(false);
  // Al tocar el buscador en el teléfono el panel sube y se queda arriba hasta cerrarse
  const [expandido, setExpandido] = useState(false);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  // Un teléfono acostado es ancho, pero el teclado le deja muy poco alto
  const grande = width > ANCHO_TABLETA && height > 600;
  const conTeclado = expandido && (!grande || Platform.OS !== "web");
  const elegido = bancos.find((b) => b.nombre === banco);
  const texto = elegido ? `${elegido.nombre} — ${describirTasa(elegido)}` : TEXTOS[estado];
  const inactivo = estado !== "ok";
  const resultados = buscarBancos(bancos, busqueda);

  const abrir = () => {
    setBusqueda("");
    setBuscando(false);
    setExpandido(false);
    setAbierto(true);
  };
  const cerrar = () => setAbierto(false);
  const elegir = (item) => {
    onChange(item);
    cerrar();
  };

  return (
    <View>
      <Text style={estilosCampo.etiqueta}>Banco (opcional)</Text>
      <Pressable
        role="button"
        aria-label={`Banco: ${texto}`}
        aria-expanded={abierto}
        aria-busy={estado === "cargando"}
        disabled={inactivo}
        onPress={abrir}
        style={[estilosCampo.campo, styles.selector]}
      >
        {estado === "cargando" ? (
          <Skeleton altoLinea={tipografia.cuerpo.lineHeight} style={styles.cargando} />
        ) : (
          <Text style={[styles.texto, inactivo && styles.inactivo]}>{texto}</Text>
        )}
        <Lucide name="chevron-down" size={18} color={colores.textoSuave} />
      </Pressable>

      <Modal
        visible={abierto}
        transparent
        animationType="fade"
        onRequestClose={cerrar}
        // En Android el modal es otra ventana. Así ocupa toda la pantalla y no
        // cambia de tamaño con el teclado, que desplazaría el buscador
        statusBarTranslucent
        navigationBarTranslucent
      >
        <View style={[styles.capa, grande && styles.capaGrande]}>
          {/* Tocar fuera cierra la lista. No es un Pressable para que no reciba el foco */}
          <View
            style={StyleSheet.absoluteFill}
            onStartShouldSetResponder={() => true}
            onResponderRelease={cerrar}
            aria-hidden
          />
          <View
            testID="panel-bancos"
            style={[
              styles.panel,
              grande ? styles.panelGrande : { paddingBottom: 8 + insets.bottom },
              // El teclado tapa la parte de abajo: con el buscador arriba, los
              // resultados quedan a la vista en cualquier teléfono
              expandido &&
                !grande && [styles.panelExpandido, { marginTop: insets.top + 8 }],
            ]}
          >
            <View style={styles.encabezado}>
              <Text role="heading" style={styles.titulo}>
                Selecciona un banco
              </Text>
              <Pressable role="button" aria-label="Cerrar" onPress={cerrar} hitSlop={12}>
                <Lucide name="x" size={22} color={colores.texto} />
              </Pressable>
            </View>
            <View
              style={[
                estilosCampo.campo,
                styles.buscador,
                buscando && { borderColor: colores.acento },
              ]}
            >
              <Lucide name="search" size={18} color={colores.textoSuave} />
              <TextInput
                aria-label="Buscar banco"
                placeholder="Buscar banco"
                placeholderTextColor={colores.textoTenue}
                value={busqueda}
                onChangeText={setBusqueda}
                // Enter elige el banco cuando solo queda uno
                onSubmitEditing={() => resultados.length === 1 && elegir(resultados[0])}
                onFocus={() => {
                  setBuscando(true);
                  setExpandido(true);
                }}
                onBlur={() => setBuscando(false)}
                // En el teléfono no se enfoca solo, para que el teclado no tape la lista
                autoFocus={grande}
                autoComplete="off"
                autoCorrect={false}
                returnKeyType="search"
                style={[estilosCampo.entrada, styles.entrada]}
              />
              {busqueda !== "" && (
                <Pressable
                  role="button"
                  aria-label="Borrar búsqueda"
                  onPress={() => setBusqueda("")}
                  hitSlop={12}
                >
                  <Lucide name="circle-x" size={18} color={colores.textoSuave} />
                </Pressable>
              )}
            </View>
            <FlatList
              // Lista nueva en cada búsqueda: empieza arriba, donde están las
              // coincidencias, aunque antes se hubiera deslizado
              key={busqueda}
              data={resultados}
              style={styles.lista}
              contentContainerStyle={
                conTeclado && { paddingBottom: height * ESPACIO_TECLADO }
              }
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text aria-live="polite" style={styles.vacio}>
                  {`No hay bancos que coincidan con "${busqueda.trim()}".`}
                </Text>
              }
              keyExtractor={(b) => b.nombre}
              initialNumToRender={30}
              renderItem={({ item }) => (
                <Pressable
                  role="button"
                  aria-label={`${item.nombre}, ${describirTasa(item)}`}
                  aria-selected={item.nombre === banco}
                  onPress={() => elegir(item)}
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
    // Alto fijo: el panel no cambia de tamaño al filtrar
    height: "80%",
    padding: 8,
    borderWidth: 1,
    borderColor: colores.borde,
    borderTopLeftRadius: RADIO,
    borderTopRightRadius: RADIO,
    backgroundColor: colores.tarjeta,
  },
  panelExpandido: { flex: 1, height: "auto" },
  panelGrande: { maxHeight: 640, borderRadius: RADIO },
  encabezado: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  titulo: tipografia.subtitulo,
  buscador: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingVertical: 0,
  },
  entrada: { flex: 1, minWidth: 0, minHeight: 42, padding: 0 },
  lista: { flex: 1 },
  vacio: { ...tipografia.nota, padding: 16 },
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
