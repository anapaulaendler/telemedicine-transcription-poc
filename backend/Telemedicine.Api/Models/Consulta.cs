using Telemedicine.Api.Enums;

namespace Telemedicine.Api.Models;

public class Consulta
{
    public int Id { get; set; }
    public DateTime DataHora { get; set; } = DateTime.UtcNow;
    public Status Status { get; set; }
    public ICollection<AudioGravacao> Audios { get; set; } = new List<AudioGravacao>();
}