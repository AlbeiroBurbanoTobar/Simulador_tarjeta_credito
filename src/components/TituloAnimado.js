import { useEffect, useState } from "react";
import { StyleSheet, Text, useWindowDimensions } from "react-native";
import { useReducirMovimiento } from "../hooks/useReducirMovimiento";
import { ANCHO_TABLETA, colores, tipografia } from "../tema";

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
  const estilo = width > ANCHO_TABLETA ? tipografia.portada : tipografia.titulo;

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
      // Reserva dos líneas para que la página no salte mientras se escribe
      style={[estilo, { minHeight: estilo.lineHeight * 2 }]}
    >
      {reducirMovimiento ? textos[0] : texto.slice(0, largo)}
      {!reducirMovimiento && <Text style={styles.cursor}>|</Text>}
    </Text>
  );
};

const styles = StyleSheet.create({
  cursor: { color: colores.acento },
});

export default TituloAnimado;
