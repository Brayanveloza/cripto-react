import { useEffect, useState } from "react";
import styled from "@emotion/styled";
import useSelectMonedas from "../hooks/useSelectMonedas";
import { monedas } from "../data/monedas";
import MensajeError from "./Error";
import PropTypes from "prop-types";

const InputSubmit = styled.input`
  background-color: #9497ff;
  border: none;
  width: 100%;
  padding: 10px;
  color: #fff;
  font-weight: 700;
  text-transform: uppercase;
  font-size: 20px;
  border-radius: 5px;
  margin-top: 30px;
  transition: background-color 0.3s ease;
  &:hover {
    background-color: #7a7dfe;
    cursor: pointer;
  }
`;

const Formulario = ({ setMonedas }) => {
  const [criptos, setCriptos] = useState([]);
  const [error, setError] = useState(false);
  const [moneda, SelectMonedas] = useSelectMonedas(
    "Elige tu moneda a cotizar",
    monedas
  );
  const [criptomoneda, SelectCriptoMoneda] = useSelectMonedas(
    "Elige tu CriptoMoneda",
    criptos
  );

  useEffect(() => {
    const consultarAPI = async () => {
      try {
        const guardadas = localStorage.getItem("criptos");
        if (guardadas) {
          setCriptos(JSON.parse(guardadas));
          return;
        }

        const url =
          "https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1";
        const respuesta = await fetch(url);
        if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
        const resultado = await respuesta.json();
        const arrayCriptos = resultado.map((cripto) => ({
          id: cripto.id,
          nombre: cripto.name,
        }));

        localStorage.setItem("criptos", JSON.stringify(arrayCriptos));
        setCriptos(arrayCriptos);
      } catch (error) {
        console.error(error);
      }
    };
    consultarAPI();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();

    if ([moneda, criptomoneda].includes("")) {
      setError(true);
      return;
    }
    setError(false);
    setMonedas({
      moneda,
      criptomoneda,
    });
  };

  return (
    <>
      {error && <MensajeError>Todos los campos son obligatorios</MensajeError>}

      <form onSubmit={handleSubmit}>
        <SelectMonedas />
        <SelectCriptoMoneda />
        <InputSubmit type="submit" value="cotizar" />
      </form>
    </>
  );
};

Formulario.propTypes = {
  setMonedas: PropTypes.func.isRequired,
};

export default Formulario;