export default function TranscricaoPanel({ dados, participante }) {
  return (
    <div className="transcricao" style={{ backgroundColor: "black" }}>
      <h3>Transcrição: {participante}</h3>
      <div className="segmentos">
        {dados.segments.map((seg, i) => (
          <div key={i} className="segmento">
            <span className="timestamp">
              {formatarTempo(seg.start)} → {formatarTempo(seg.end)}
            </span>
            <p>{seg.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatarTempo(segundos) {
  const m = Math.floor(segundos / 60).toString().padStart(2, "0");
  const s = Math.floor(segundos % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}