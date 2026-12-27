import { useEffect, useState } from "react";
import { StyleSheet, Text, useWindowDimensions } from "react-native";
import { useReducirMovimiento } from "../hooks/useReducirMovimiento";
import { ANCHO_ESCRITORIO, colores, fuenteMono } from "../tema";

const VELOCIDAD_ESCRIBIR = 150;
const VELOCIDAD_BORRAR = 80;
const PAUSA_COMPLETO = 2000;
const PAUSA_VACIO = 300;

/**
 * Título que escribe y borra una lista de textos.
 * @param {{textos: string[]}} props
 */
const TituloAnimado = ({ textos }) => {
  const { width } = useWindowDimensions();
  const reducirMovimiento = useReducirMovimiento();
  const [{ indice, largo, borrando }, setEstado] = useState({
    indice: 0,
    largo: 0,
    borrando: false,
  });
  const texto = textos[indice];

  useEffect(() => {
    if (reducirMovimiento) return undefined;

    let siguiente;
    let espera;
    if (!borrando && largo < texto.length) {
      siguiente = { indice, largo: largo + 1, borrando: false };
      espera = largo === 0 ? PAUSA_VACIO : VELOCIDAD_ESCRIBIR;
    } else if (!borrando) {
      siguiente = { indice, largo, borrando: true };
      espera = PAUSA_COMPLETO;
    } else if (largo > 0) {
      siguiente = { indice, largo: largo - 1, borrando: true };
      espera = VELOCIDAD_BORRAR;
    } else {
      siguiente = { indice: (indice + 1) % textos.length, largo: 0, borrando: false };
      espera = 0;
    }

    const temporizador = setTimeout(() => setEstado(siguiente), espera);
    return () => clearTimeout(temporizador);
  }, [indice, largo, borrando, texto, textos, reducirMovimiento]);

  return (
    <Text
      role="heading"
      aria-level={1}
      aria-label={textos[0]}
      numberOfLines={1}
      style={[styles.titulo, { fontSize: width > ANCHO_ESCRITORIO ? 32 : 22 }]}
    >
      {reducirMovimiento ? textos[0] : `${texto.slice(0, largo)}|`}
    </Text>
  );
};

const styles = StyleSheet.create({
  titulo: {
    marginBottom: 30,
    fontFamily: fuenteMono,
    fontWeight: "bold",
    color: colores.texto,
    textAlign: "center",
  },
});

export default TituloAnimado;
