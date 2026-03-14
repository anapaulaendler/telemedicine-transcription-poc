import { useEffect, useRef, useState } from "react";
import { useWebRTC } from "../hooks/useWebRTC";
import { useSignalR } from "../hooks/useSignalR";
import { uploadAudio, buscarConsulta } from "../services/api";
import TranscricaoPanel from "../components/TranscricaoPanel";

export default function Sala({ consultaId, participante }) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const signalRRef = useRef(null);

  const [encerrada, setEncerrada] = useState(false);
  const [transcricao, setTranscricao] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const {
    pronto,
    iniciarMidia,
    criarOffer,
    responderOffer,
    receberAnswer,
    receberIceCandidate,
    iniciarGravacao,
    pararGravacao,
    encerrar,
  } = useWebRTC(localVideoRef, remoteVideoRef);

  async function onParceiroChamou() {
    if (participante === "medico") {
      const sdp = await criarOffer((candidate) =>
        signalRRef.current.invoke("EnviarIceCandidate", String(consultaId), candidate)
      );
      await signalRRef.current.invoke("EnviarOffer", String(consultaId), sdp);
    }
  }

  async function onOffer(sdp) {
    const answer = await responderOffer(sdp, (candidate) =>
      signalRRef.current.invoke("EnviarIceCandidate", String(consultaId), candidate)
    );
    await signalRRef.current.invoke("EnviarAnswer", String(consultaId), answer);
  }

  async function onAnswer(sdp) {
    await receberAnswer(sdp);
  }

  async function onIceCandidate(candidate) {
    await receberIceCandidate(candidate);
  }

  signalRRef.current = useSignalR(onOffer, onAnswer, onIceCandidate, onParceiroChamou);

  useEffect(() => {
    async function iniciar() {
      await iniciarMidia();
      iniciarGravacao(); 
  
      try {
        await signalRRef.current.current.invoke("EntrarNaSala", String(consultaId));
      } catch (e) {
        console.error("Erro ao entrar na sala:", e);
      }
    }
    iniciar();
  }, []);

  async function encerrarChamada() {
    const audioBlob = await pararGravacao();
    encerrar();
    setEncerrada(true);
    setCarregando(true);

    try {
      const resultado = await uploadAudio(consultaId, participante, audioBlob);
      setTranscricao(resultado);
    } catch (e) {
      console.error("Falha no upload/transcrição:", e.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="sala">
      <h2>Consulta #{consultaId} — {participante}</h2>

      {participante === "medico" && (
        <div className="codigo-sala">
            Código da consulta: <strong>{consultaId}</strong>
            <span> — compartilhe com o paciente</span>
        </div>
      )}

      <div className="videos">
        <video ref={localVideoRef} autoPlay muted playsInline />
        <video ref={remoteVideoRef} autoPlay playsInline />
      </div>

      {!encerrada && (
        <button className="btn-encerrar" onClick={encerrarChamada}>
          Encerrar e transcrever
        </button>
      )}

      {carregando && <p>Processando transcrição...</p>}

      {transcricao && <TranscricaoPanel dados={transcricao} participante={participante} />}
    </div>
  );
}