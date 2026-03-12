namespace Telemedicine.Api.Models;

public class Transcricao
{
    public int Id { get; set; }
    public int AudioGravacaoId { get; set; }
    public string TextoCompleto { get; set; } = string.Empty;
    public string SegmentosJson { get; set; } = "[]";
    public DateTime DataProcessamento { get; set; } = DateTime.UtcNow;

    public AudioGravacao AudioGravacao { get; set; } = null!;
}