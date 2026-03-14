using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using Telemedicine.Api.Data;
using Telemedicine.Api.Enums;
using Telemedicine.Api.Models;
using Telemedicine.Api.Services;

namespace Telemedicine.Api.Controllers;

[ApiController]
[Route("api/transcricao")]
public class TranscricaoController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly WhisperService _whisper;
    private readonly string _uploadsPath;

    public TranscricaoController(AppDbContext db, WhisperService whisper, IConfiguration config)
    {
        _db = db;
        _whisper = whisper;
        // NOTA: Para o TCC, vamos colocar no appsettings o caminho para o script. Aqui tá hardcodado por facilidade.
        _uploadsPath = config["Storage:UploadsPath"] ?? "uploads";
        Directory.CreateDirectory(_uploadsPath);
    }

    [HttpPost("{consultaId}/upload")]
    public async Task<IActionResult> UploadETranscrever(
        int consultaId,
        IFormFile audio,
        [FromQuery] Participante participante)
    {
        if (audio is null || audio.Length == 0)
            return BadRequest("Arquivo inválido.");

        if (participante is not (Participante.Medico or Participante.Paciente))
            return BadRequest("Participante deve ser 'medico' ou 'paciente'.");

        var consulta = await _db.Consultas.FindAsync(consultaId);
        if (consulta is null) return NotFound("Consulta não encontrada.");

        var nomeArquivo = $"consulta-{consultaId}-{participante}-{DateTime.UtcNow:yyyyMMddHHmmss}{Path.GetExtension(audio.FileName)}";
        var caminhoArquivo = Path.Combine(_uploadsPath, nomeArquivo);

        using (var stream = new FileStream(caminhoArquivo, FileMode.Create))
            await audio.CopyToAsync(stream);

        var audioGravacao = new AudioGravacao
        {
            ConsultaId = consultaId,
            Participante = participante,
            CaminhoArquivo = caminhoArquivo
        };
        _db.Audios.Add(audioGravacao);
        await _db.SaveChangesAsync();

        var resultado = await _whisper.TranscreverAsync(caminhoArquivo);
        if (resultado is null)
            return StatusCode(500, new { erro = "Falha na transcrição." });

        var transcricao = new Transcricao
        {
            AudioGravacaoId = audioGravacao.Id,
            TextoCompleto = resultado.Text,
            SegmentosJson = JsonSerializer.Serialize(resultado.Segments)
        };
        _db.Transcricoes.Add(transcricao);
        await _db.SaveChangesAsync();

        return Ok(new
        {
            audioGravacao.Id,
            audioGravacao.Participante,
            resultado.Text,
            resultado.Segments
        });
    }
}