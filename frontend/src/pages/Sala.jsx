import { useEffect, useRef, useState } from "react";
import { useWebRTC } from "../hooks/useWebRTC";
import { useSignalR } from "../hooks/useSignalR";
import { uploadAudio } from "../services/api";
import TranscricaoPanel from "../components/TranscricaoPanel";

export default function Sala({ consultaId, participante }) {
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);

  const [encerrada, setEncerrada] = useState(false);
  const [transcricao, setTranscricao] = useState(null);
  const [carregando, setCarregando] = useState(false);

  const signalR = useSignalR(onOffer, onAnswer, onIceCandidate, onParceiroChamou);

  const {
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
      const sdp = await criarOffer((candidate) => {
        if (candidate) signalR.current.invoke("EnviarIceCandidate", String(consultaId), candidate);
      });
      await signalR.current.invoke("EnviarOffer", String(consultaId), sdp);
    }
  }

  async function onOffer(sdp) {
    const answer = await responderOffer(sdp, (candidate) => {
      if (candidate) signalR.current.invoke("EnviarIceCandidate", String(consultaId), candidate);
    });
    await signalR.current.invoke("EnviarAnswer", String(consultaId), answer);
  }

  async function onAnswer(sdp) {
    await receberAnswer(sdp);
  }

  async function onIceCandidate(candidate) {
    if (candidate) {
      await receberIceCandidate(candidate);
    }
  }

  useEffect(() => {
    async function iniciar() {
      try {
        await iniciarMidia();
        iniciarGravacao();
  
        await signalR.current.start();
        await signalR.current.invoke("EntrarNaSala", String(consultaId));
      } catch (err) {
        console.error("Erro ao iniciar sala:", err);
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
            <span> - compartilhe com o paciente</span>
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