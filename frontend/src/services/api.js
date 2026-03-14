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
    `${BASE_URL}/transcricao/${consultaId}/upload?participante=${capitalize(participante)}`,
    { method: "POST", body: form }
  );

  const data = await res.json();

  if (!res.ok) {
    console.error("Erro no upload:", data);
    throw new Error(data.erro ?? "Erro desconhecido");
  }

  return data;
}

function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}