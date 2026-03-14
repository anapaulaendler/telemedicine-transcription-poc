using Microsoft.AspNetCore.SignalR;

namespace Telemedicine.Api.Hubs;

public class ConsultaHub : Hub
{
    public async Task EntrarNaSala(string consultaId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, consultaId);
        await Clients.OthersInGroup(consultaId).SendAsync("ParceiroChamou", Context.ConnectionId);
    }

    public async Task EnviarOffer(string consultaId, string sdp)
    {
        await Clients.OthersInGroup(consultaId).SendAsync("ReceberOffer", sdp);
    }

    public async Task EnviarAnswer(string consultaId, string sdp)
    {
        await Clients.OthersInGroup(consultaId).SendAsync("ReceberAnswer", sdp);
    }

    public async Task EnviarIceCandidate(string consultaId, string candidate)
    {
        await Clients.OthersInGroup(consultaId).SendAsync("ReceberIceCandidate", candidate);
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        await Clients.All.SendAsync("ParceiroCaiu", Context.ConnectionId);
        await base.OnDisconnectedAsync(exception);
    }
}