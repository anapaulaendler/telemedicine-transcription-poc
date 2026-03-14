using System.Text.Json.Serialization;
using Microsoft.EntityFrameworkCore;
using Telemedicine.Api.Data;
using Telemedicine.Api.Hubs;
using Telemedicine.Api.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers()
    .AddJsonOptions(opts =>
        opts.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

builder.Services.AddEndpointsApiExplorer();

// Connection String hardcodada também por facilidade
builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlite("Data Source=telemedicine.db"));

builder.Services.AddScoped<WhisperService>();
builder.Services.AddSignalR();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.WithOrigins("http://localhost:5173").AllowAnyMethod().AllowAnyHeader().AllowCredentials());
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

app.UseCors();
app.MapControllers();
app.MapHub<ConsultaHub>("/hubs/consulta");

await app.RunAsync();