import { useRef, useState } from "react";

const ICE_SERVERS = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };

export function useWebRTC(localVideoRef, remoteVideoRef) {
  const peerConnectionRef = useRef(null);           
  const localStreamRef = useRef(null);  
  const recorderRef = useRef(null);     
  const chunksRef = useRef([]);         
  const [pronto, setPronto] = useState(false);

  async function iniciarMidia() {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
      audio: true,
    });
    localStreamRef.current = stream;
    localVideoRef.current.srcObject = stream;
    setPronto(true);
    return stream;
  }

  function criarPeerConnection(onIceCandidate) {
    const pc = new RTCPeerConnection(ICE_SERVERS);
    peerConnectionRef.current = pc;

    pc.ontrack = (event) => {
      remoteVideoRef.current.srcObject = event.streams[0];
    };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        onIceCandidate(JSON.stringify(event.candidate));
      }
    };

    localStreamRef.current.getTracks().forEach((track) => {
      pc.addTrack(track, localStreamRef.current);
    });

    return pc;
  }

  async function criarOffer(onIceCandidate) {
    const pc = criarPeerConnection(onIceCandidate);
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    return JSON.stringify(offer);
  }

  async function responderOffer(offerSdp, onIceCandidate) {
    const pc = criarPeerConnection(onIceCandidate);
    await pc.setRemoteDescription(JSON.parse(offerSdp));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    return JSON.stringify(answer);
  }

  async function receberAnswer(answerSdp) {
    await peerConnectionRef.current.setRemoteDescription(JSON.parse(answerSdp));
  }

  async function receberIceCandidate(candidateStr) {
    await peerConnectionRef.current.addIceCandidate(JSON.parse(candidateStr));
  }

  function iniciarGravacao() {
    const audioStream = new MediaStream(
      localStreamRef.current.getAudioTracks()
    );
    const recorder = new MediaRecorder(audioStream);
    recorderRef.current = recorder;
    chunksRef.current = [];

    recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
    recorder.start();
  }

  function pararGravacao() {
    return new Promise((resolve) => {
      if (!recorderRef.current) {
        console.warn("Gravação não iniciada.");
        resolve(new Blob([], { type: "audio/webm" }));
        return;
      }
      recorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        resolve(blob);
      };
      recorderRef.current.stop();
    });
  }

  function encerrar() {
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    peerConnectionRef.current?.close();
  }

  return {
    pronto,
    iniciarMidia,
    criarOffer,
    responderOffer,
    receberAnswer,
    receberIceCandidate,
    iniciarGravacao,
    pararGravacao,
    encerrar,
  };
}