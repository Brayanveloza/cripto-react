import { useState, useEffect } from "react";
import styled from "@emotion/styled";
import Formulario from "./components/Formulario";
import Resultado from "./components/Resultado";
import Spinner from "./components/Spinner";
import ImagenCripto from "./img/imagen-criptos.png";

const Contenedor = styled.div`
  max-width: 900px;
  margin: 0 auto;
  width: 90%;
  @media (min-width: 992px) {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    column-gap: 2rem;
  }
`;
const Imagen = styled.img`
  max-width: 400px;
  width: 80%;
  margin: 100px auto 0 auto;
  display: block;
`;

const Heading = styled.h1`
  font-family: "Lato", sans-serif;
  color: #fff;
  text-align: center;
  font-weight: 700;
  margin-top: 80px;
  margin-bottom: 50px;
  font-size: 34px;

  &::after {
    content: "";
    width: 100px;
    height: 6px;
    background-color: #66a2fe;
    display: block;
    margin: 10px auto 0 auto;
  }
`;

function App() {
  const [monedas, setMonedas] = useState({});
  const [resultado, setResultado] = useState({});
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!monedas.criptomoneda) return;

    const cotizarCripto = async () => {
      setCargando(true);
      setResultado({});

      try {
        const { moneda, criptomoneda } = monedas;
        const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${criptomoneda}`;
        const respuesta = await fetch(url);
        if (!respuesta.ok) throw new Error(`Error ${respuesta.status}`);
        const [cripto] = await respuesta.json();
        if (!cripto) throw new Error("No hay datos para esa moneda");

        let tasa = 1;
        if (moneda !== "USD") {
          const respuestaTasa = await fetch("https://open.er-api.com/v6/latest/USD");
          if (!respuestaTasa.ok) throw new Error(`Error ${respuestaTasa.status}`);
          const { rates } = await respuestaTasa.json();
          tasa = rates[moneda];
          if (!tasa) throw new Error(`No hay tasa para ${moneda}`);
        }

        const dinero = (valor) => {
          const convertido = valor * tasa;
          return new Intl.NumberFormat("es-CO", {
            style: "currency",
            currency: moneda,
            maximumFractionDigits: convertido < 1 ? 6 : 2,
          }).format(convertido);
        };

        setResultado({
          PRICE: dinero(cripto.current_price),
          HIGHDAY: dinero(cripto.high_24h),
          LOWDAY: dinero(cripto.low_24h),
          CHANGEPCT24HOUR: `${cripto.price_change_percentage_24h?.toFixed(2)} %`,
          IMAGEURL: cripto.image,
          LASTUPDATE: new Date(cripto.last_updated).toLocaleString("es-CO"),
        });
      } catch (error) {
        console.error(error);
        alert("No se pudo cotizar. Espera un momento e intenta de nuevo.");
      } finally {
        setCargando(false);
      }
    };

    cotizarCripto();
  }, [monedas]);

  return (
    <Contenedor>
      <Imagen src={ImagenCripto} alt="imagenes criptomonedas" />

      <div>
        <Heading>Cotiza Criptomonedas al Instante</Heading>
        <Formulario setMonedas={setMonedas} />

        {cargando && <Spinner />}
        {resultado.PRICE && <Resultado resultado={resultado} />}
      </div>
    </Contenedor>
  );
}

export default App;