import { useEffect, useRef } from "react";
import * as signalR from "@microsoft/signalr";

export function useSignalR(onOffer, onAnswer, onIceCandidate, onParceiroChamou) {
  const connectionRef = useRef(null);

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl("http://localhost:5092/hubs/consulta")
      .withAutomaticReconnect()
      .build();

    connection.on("ParceiroChamou", onParceiroChamou);
    connection.on("ReceberOffer", onOffer);
    connection.on("ReceberAnswer", onAnswer);
    connection.on("ReceberIceCandidate", onIceCandidate);

    connection.start().catch(console.error);
    connectionRef.current = connection;

    return () => connection.stop();
  }, []);

  return connectionRef;
}