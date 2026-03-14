using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Telemedicine.Api.Data;
using Telemedicine.Api.Enums;
using Telemedicine.Api.Models;

namespace Telemedicine.Api.Controllers;

[ApiController]
[Route("api/consultas")]
public class ConsultasController : ControllerBase
{
    private readonly AppDbContext _db;

    public ConsultasController(AppDbContext db) => _db = db;

    [HttpPost]
    public async Task<IActionResult> Criar()
    {
        var consulta = new Consulta();
        _db.Consultas.Add(consulta);
        await _db.SaveChangesAsync();
        return Ok(new { consulta.Id, consulta.Status, consulta.DataHora });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Buscar(int id)
    {
        var consulta = await _db.Consultas
            .Include(c => c.Audios)
                .ThenInclude(a => a.Transcricao)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (consulta is null) return NotFound();
        return Ok(consulta);
    }

    [HttpPatch("{id}/status")]
    public async Task<IActionResult> AtualizarStatus(int id, [FromBody] Status status)
    {
        var consulta = await _db.Consultas.FindAsync(id);
        if (consulta is null) return NotFound();

        consulta.Status = status;
        await _db.SaveChangesAsync();
        return NoContent();
    }
}