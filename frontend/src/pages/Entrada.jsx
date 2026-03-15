import { useState } from "react";
import { criarConsulta } from "../services/api";

export default function Entrada({ onEntrar }) {
  const [consultaId, setConsultaId] = useState("");
  const [erro, setErro] = useState("");

  async function entrarComoMedico() {
    const consulta = await criarConsulta();
    onEntrar(consulta.id, "medico");
  }

  function entrarComoPaciente() {
    if (!consultaId.trim()) {
      setErro("Informe o código da consulta.");
      return;
    }
    onEntrar(Number(consultaId), "paciente");
  }

  return (
    <div className="entrada">
      <h1>Telemedicina</h1>

      <section>
        <h2>Médico</h2>
        <p>Criar uma nova consulta e compartilhar o código com o paciente:</p>
        <button onClick={entrarComoMedico}>Iniciar consulta</button>
      </section>

      <hr />

      <section>
        <h2>Paciente</h2>
        <input
          type="number"
          placeholder="Código da consulta"
          value={consultaId}
          onChange={(e) => setConsultaId(e.target.value)}
        />
        {erro && <span className="erro">{erro}</span>}
        <button onClick={entrarComoPaciente}>Entrar na consulta</button>
      </section>
    </div>
  );
}