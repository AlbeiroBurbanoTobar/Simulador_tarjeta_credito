import { useEffect, useState } from "react";
import { Keyboard, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Lucide } from "@react-native-vector-icons/lucide";
import Aviso from "./Aviso";
import Boton from "./Boton";
import Campo from "./Campo";
import PlanPagos from "./PlanPagos";
import SelectorBanco from "./SelectorBanco";
import Skeleton from "./Skeleton";
import TituloAnimado from "./TituloAnimado";
import { registrarError, registrarEvento } from "../services/analitica";
import { obtenerTasasBancos, obtenerTasaUsura } from "../services/tasas";
import {
  calcularCuotas,
  formatFecha,
  formatNumber,
  parseDecimal,
  rangoMonto,
  validar,
} from "../utils/credito";
import {
  ANCHO_ESCRITORIO,
  ANCHO_TABLETA,
  colores,
  estiloTarjeta,
  tipografia,
} from "../tema";

const TITULOS = ["Simulador de Crédito", "Calculadora de Cuotas"];

/**
 * Componente principal para simular créditos con tarjeta de crédito.
 */
const CreditSimulator = () => {
  const { width } = useWindowDimensions();
  const tableta = width > ANCHO_TABLETA;
  const escritorio = width > ANCHO_ESCRITORIO;
  const separacion = tableta ? 80 : 40;
  const [montoTotal, setMontoTotal] = useState("");
  const [numCuotas, setNumCuotas] = useState("");
  const [tasaInteres, setTasaInteres] = useState("");
  const [planPagos, setPlanPagos] = useState(null);
  const [error, setError] = useState(null);
  const [banco, setBanco] = useState("");
  // Tasas de referencia de datos.gov.co; si fallan, la tasa se ingresa a mano
  const [tasasBancos, setTasasBancos] = useState({ estado: "cargando" });
  const [usura, setUsura] = useState(null);
  const [cargandoUsura, setCargandoUsura] = useState(true);

  useEffect(() => {
    let activo = true;

    obtenerTasasBancos()
      .then((datos) => activo && setTasasBancos({ estado: "ok", ...datos }))
      .catch((e) => {
        registrarError(e, "tasas de bancos");
        if (activo) setTasasBancos({ estado: "error" });
      });

    obtenerTasaUsura()
      .then((datos) => activo && setUsura(datos))
      .catch((e) => registrarError(e, "tasa de usura"))
      .finally(() => activo && setCargandoUsura(false));

    return () => {
      activo = false;
    };
  }, []);

  /**
   * Actualiza un campo y descarta el plan calculado, que ya no corresponde a los datos.
   */
  const actualizar = (setter) => (value) => {
    setter(value);
    setPlanPagos(null);
    setError(null);
  };

  /**
   * Al elegir un banco, llena la tasa mensual con su tasa plena.
   */
  const handleBancoChange = ({ nombre, tasaMV }) => {
    registrarEvento("banco_seleccionado", { banco: nombre });
    setBanco(nombre);
    actualizar(setTasaInteres)(tasaMV.toFixed(4));
  };

  /**
   * Si la tasa se edita a mano, deja de corresponder al banco elegido.
   */
  const handleTasaChange = (value) => {
    setBanco("");
    actualizar(setTasaInteres)(value);
  };

  /**
   * Valida los datos y calcula el plan de pagos.
   */
  const handleCalcular = () => {
    Keyboard.dismiss();

    const monto = Number(montoTotal.replace(/\./g, ""));
    const cuotas = parseDecimal(numCuotas);
    const tasa = parseDecimal(tasaInteres);

    const mensajeError = validar(monto, cuotas, tasa);
    setError(mensajeError);
    setPlanPagos(mensajeError ? null : calcularCuotas(monto, cuotas, tasa));

    if (mensajeError) {
      registrarEvento("simulacion_invalida", { motivo: mensajeError });
    } else {
      // El monto exacto no se envía, solo el rango
      registrarEvento("simulacion_calculada", {
        rango_monto: rangoMonto(monto),
        cuotas,
        banco: banco || "ninguno",
        supera_usura: usura ? (tasa > usura.usuraMV ? "sí" : "no") : "sin dato",
      });
    }
  };

  /**
   * Limpia el formulario y el plan de pagos.
   */
  const handleReset = () => {
    setMontoTotal("");
    setNumCuotas("");
    setTasaInteres("");
    setBanco("");
    setPlanPagos(null);
    setError(null);
  };

  const superaUsura = usura && parseDecimal(tasaInteres) > usura.usuraMV;

  return (
    <View style={{ gap: separacion }}>
      <View style={[styles.portada, escritorio && styles.portadaEscritorio]}>
        <View style={escritorio && styles.columna}>
          <Text style={styles.rotulo}>Tarjeta de crédito</Text>
          <TituloAnimado textos={TITULOS} />
          <Text style={styles.descripcion}>
            Calcula cuánto pagarás cada mes por una compra y cuánto de eso son
            intereses, con las tasas que reportan los bancos en Colombia.
          </Text>
        </View>

        <View
          style={[
            styles.tarjeta,
            { padding: tableta ? 24 : 16 },
            escritorio && styles.columna,
          ]}
        >
          <Campo
            etiqueta="Monto Total"
            inputMode="numeric"
            value={montoTotal}
            onChangeText={(value) => actualizar(setMontoTotal)(formatNumber(value))}
            onSubmitEditing={handleCalcular}
            placeholder="Ingresa el monto de la compra"
          />
          <Campo
            etiqueta="Número de Cuotas"
            inputMode="numeric"
            // Hasta 999 cuotas: una tabla más larga bloquearía el teléfono
            maxLength={3}
            value={numCuotas}
            onChangeText={actualizar(setNumCuotas)}
            onSubmitEditing={handleCalcular}
            placeholder="Ingresa el número de cuotas"
          />
          <View>
            <SelectorBanco
              estado={tasasBancos.estado}
              bancos={tasasBancos.bancos}
              banco={banco}
              onChange={handleBancoChange}
            />
            {tasasBancos.estado === "cargando" && (
              // Las líneas que ocupa la nota en cada ancho de pantalla
              <Skeleton lineas={tableta ? 3 : 5} style={styles.skeleton} />
            )}
            {tasasBancos.estado === "ok" && (
              <Text style={styles.nota}>
                Tasa plena de tarjetas de crédito de personas naturales: la más alta que
                el banco reportó a la Superintendencia Financiera (corte{" "}
                {formatFecha(tasasBancos.fechaCorte)}). Compras con tasas promocionales
                pueden tener una tasa menor; revisa tu extracto.
              </Text>
            )}
          </View>
          <View>
            <Campo
              etiqueta="Tasa de Interés Mensual (%)"
              inputMode="decimal"
              value={tasaInteres}
              onChangeText={handleTasaChange}
              onSubmitEditing={handleCalcular}
              placeholder="Tasa mensual (M.V.). Ejemplo: 2.06"
            />
            {cargandoUsura && (
              <Skeleton lineas={tableta ? 1 : 2} style={styles.skeleton} />
            )}
            {usura &&
              (superaUsura ? (
                <Aviso
                  icono="triangle-alert"
                  texto={`Esta tasa supera la tasa de usura vigente (${usura.usuraMV.toFixed(2)} % M.V.), el máximo legal que se puede cobrar.`}
                />
              ) : (
                <Text style={styles.nota}>
                  {`Tasa de usura vigente: ${usura.usuraMV.toFixed(2)} % M.V. (${usura.usuraEA.toFixed(2)} % E.A.), válida hasta el ${formatFecha(usura.vigenciaHasta)}.`}
                </Text>
              ))}
          </View>
          {error && (
            <View role="alert" aria-live="assertive">
              <Aviso icono="circle-alert" texto={error} />
            </View>
          )}
          <View style={styles.acciones}>
            <Boton
              titulo="Calcular"
              icono={<Lucide name="calculator" size={16} color={colores.lienzo} />}
              onPress={handleCalcular}
            />
            <Boton titulo="Limpiar" secundario onPress={handleReset} />
          </View>
        </View>
      </View>

      {planPagos && <PlanPagos plan={planPagos} />}
    </View>
  );
};

const styles = StyleSheet.create({
  portada: { gap: 32 },
  portadaEscritorio: { flexDirection: "row", alignItems: "flex-start", gap: 64 },
  columna: { flex: 1 },
  rotulo: { ...tipografia.rotulo, marginBottom: 24 },
  descripcion: {
    ...tipografia.cuerpo,
    maxWidth: 480,
    marginTop: 16,
    color: colores.textoSuave,
  },
  tarjeta: { ...estiloTarjeta, gap: 24 },
  nota: { ...tipografia.nota, marginTop: 8 },
  skeleton: { marginTop: 8 },
  acciones: { flexDirection: "row", gap: 8 },
});

export default CreditSimulator;
