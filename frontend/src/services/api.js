const BASE_URL = "http://localhost:5092/api";

export async function criarConsulta() {
  const res = await fetch(`${BASE_URL}/consultas`, { method: "POST" });
  return res.json();
}

export async function buscarConsulta(id) {
  const res = await fetch(`${BASE_URL}/consultas/${id}`);
  return res.json();
}

export async function uploadAudio(consultaId, participante, audioBlob) {
  const form = new FormData();
  form.append("audio", audioBlob, `${participante}.webm`);

  const res = await fetch(
    `${BASE_URL}/transcricao/${consultaId}/upload?participante=${participante}`,
    { method: "POST", body: form }
  );
  return res.json();
}