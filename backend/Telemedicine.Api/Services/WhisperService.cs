using System.Diagnostics;
using System.Text.Json;

namespace Telemedicine.Api.Services;

public class WhisperService
{
    private readonly string _scriptPath;
    private readonly ILogger<WhisperService> _logger;

    public WhisperService(IConfiguration config, ILogger<WhisperService> logger)
    {
        // NOTA: Para o TCC, vamos colocar no appsettings o caminho para o script. Aqui tá hardcodado por facilidade.
        _scriptPath = config["Whisper:ScriptPath"] ?? "transcribe.py";
        _logger = logger;
    }

    public async Task<WhisperResult?> TranscreverAsync(string caminhoAudio)
    {
        var psi = new ProcessStartInfo
        {
            FileName = "python",
            Arguments = $"\"{_scriptPath}\" \"{caminhoAudio}\"",
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true
        };

        using var process = Process.Start(psi)
            ?? throw new InvalidOperationException("Não foi possível iniciar o processo Python.");

        var output = await process.StandardOutput.ReadToEndAsync();
        var error = await process.StandardError.ReadToEndAsync();
        await process.WaitForExitAsync();

        if (process.ExitCode != 0)
        {
            _logger.LogError("Whisper falhou: {Error}", error);
            return null;
        }

        return JsonSerializer.Deserialize<WhisperResult>(output,
            new JsonSerializerOptions { PropertyNameCaseInsensitive = true });
    }
}

public record WhisperResult(string Text, List<WhisperSegmento> Segments);
public record WhisperSegmento(double Start, double End, string Text);