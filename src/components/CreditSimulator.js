import { useEffect, useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";
import { Lucide } from "@react-native-vector-icons/lucide";
import Boton from "./Boton";
import Campo from "./Campo";
import PlanPagos from "./PlanPagos";
import SelectorBanco from "./SelectorBanco";
import TituloAnimado from "./TituloAnimado";
import { obtenerTasasBancos, obtenerTasaUsura } from "../services/tasas";
import {
  calcularCuotas,
  formatFecha,
  formatNumber,
  parseDecimal,
  validar,
} from "../utils/credito";
import { colores, estiloTarjeta, fuente } from "../tema";

const TITULOS = ["Simulador de Crédito", "Calculadora de Cuotas"];

/**
 * Componente principal para simular créditos con tarjeta de crédito.
 */
const CreditSimulator = () => {
  const [montoTotal, setMontoTotal] = useState("");
  const [numCuotas, setNumCuotas] = useState("");
  const [tasaInteres, setTasaInteres] = useState("");
  const [planPagos, setPlanPagos] = useState(null);
  const [error, setError] = useState(null);
  const [banco, setBanco] = useState("");
  // Tasas de referencia de datos.gov.co; si fallan, la tasa se ingresa a mano
  const [tasasBancos, setTasasBancos] = useState({ estado: "cargando" });
  const [usura, setUsura] = useState(null);

  useEffect(() => {
    let activo = true;

    obtenerTasasBancos()
      .then((datos) => activo && setTasasBancos({ estado: "ok", ...datos }))
      .catch(() => activo && setTasasBancos({ estado: "error" }));

    obtenerTasaUsura()
      .then((datos) => activo && setUsura(datos))
      .catch(() => {});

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
    <View style={styles.tarjeta}>
      <TituloAnimado textos={TITULOS} />

      <View style={styles.formulario}>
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
          {tasasBancos.estado === "ok" && (
            <Text style={styles.nota}>
              Tasa plena de tarjetas de crédito de personas naturales: la más alta que el
              banco reportó a la Superintendencia Financiera (corte{" "}
              {formatFecha(tasasBancos.fechaCorte)}). Compras con tasas promocionales pueden
              tener una tasa menor; revisa tu extracto.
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
          {usura && (
            <Text style={[styles.nota, superaUsura && styles.aviso]}>
              {superaUsura
                ? `Esta tasa supera la tasa de usura vigente (${usura.usuraMV.toFixed(2)} % M.V.), el máximo legal que se puede cobrar.`
                : `Tasa de usura vigente: ${usura.usuraMV.toFixed(2)} % M.V. (${usura.usuraEA.toFixed(2)} % E.A.), válida hasta el ${formatFecha(usura.vigenciaHasta)}.`}
            </Text>
          )}
        </View>
        {error && (
          <View role="alert" aria-live="assertive" style={styles.error}>
            <Text style={styles.errorTexto}>{error}</Text>
          </View>
        )}
        <View style={styles.acciones}>
          <Boton
            titulo="Calcular"
            icono={<Lucide name="calculator" size={16} color={colores.texto} />}
            onPress={handleCalcular}
          />
          <Boton titulo="Limpiar" secundario onPress={handleReset} />
        </View>
      </View>

      {planPagos && <PlanPagos plan={planPagos} />}
    </View>
  );
};

const styles = StyleSheet.create({
  tarjeta: { ...estiloTarjeta, maxWidth: 1080 },
  formulario: { gap: 20 },
  nota: { marginTop: 5, fontFamily: fuente, fontSize: 12.8, color: colores.textoTenue },
  aviso: { color: colores.aviso },
  error: {
    padding: 10,
    borderWidth: 1,
    borderColor: colores.error,
    borderRadius: 5,
    backgroundColor: "rgba(224, 108, 117, 0.1)",
  },
  errorTexto: { fontFamily: fuente, fontSize: 16, color: colores.error },
  acciones: { flexDirection: "row", gap: 10 },
});

export default CreditSimulator;
