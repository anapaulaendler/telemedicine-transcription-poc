import { useState } from "react";
import Entrada from "./pages/Entrada";
import Sala from "./pages/Sala";
import "./App.css";

export default function App() {
  const [sessao, setSessao] = useState(null);

  if (!sessao) {
    return (
      <Entrada
        onEntrar={(consultaId, participante) =>
          setSessao({ consultaId, participante })
        }
      />
    );
  }

  return <Sala consultaId={sessao.consultaId} participante={sessao.participante} />;
}