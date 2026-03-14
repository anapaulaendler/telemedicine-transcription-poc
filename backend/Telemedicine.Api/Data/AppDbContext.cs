using Microsoft.EntityFrameworkCore;
using Telemedicine.Api.Models;

namespace Telemedicine.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Consulta> Consultas => Set<Consulta>();
    public DbSet<AudioGravacao> Audios => Set<AudioGravacao>();
    public DbSet<Transcricao> Transcricoes => Set<Transcricao>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AudioGravacao>()
            .HasOne(a => a.Transcricao)
            .WithOne(t => t.AudioGravacao)
            .HasForeignKey<Transcricao>(t => t.AudioGravacaoId);
    }
}