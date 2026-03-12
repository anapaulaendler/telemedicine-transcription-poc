namespace Telemedicine.Api.Enums;

// SUGESTÃO: Isso daqui, no backend real, a gente pode pegar do enum de papel do usuario (Medico, Paciente). Mas como o backend vai ter aquilo de ter varios
// enums, a gente pega do frontend (tipo por conta daquelas restricoes de tela)
public enum Participante : byte
{
    Medico,
    Paciente
}