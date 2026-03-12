using Telemedicine.Api.Enums;

namespace Telemedicine.Api.Models;

public class AudioGravacao
{
    public int Id { get; set; }
    public int ConsultaId { get; set; }
    public Participante Participante { get; set; }
    public string CaminhoArquivo { get; set; } = string.Empty;
    public DateTime DataUpload { get; set; } = DateTime.UtcNow;

    public Consulta Consulta { get; set; } = null!;
    public Transcricao? Transcricao { get; set; }
}