using AssociacaoMarta.API.Data;
using AssociacaoMarta.API.DTOs;
using AssociacaoMarta.API.Models;
using AssociacaoMarta.API.Services;
using Microsoft.AspNetCore.Mvc;

namespace AssociacaoMarta.API.Controllers;

[ApiController]
[Route("triagem")]
public class TriagemController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly TriagemService _triagem;

    public TriagemController(AppDbContext db, TriagemService triagem)
    {
        _db = db;
        _triagem = triagem;
    }

    [HttpPost]
    public async Task<IActionResult> Criar([FromBody] TriagemDto dto)
    {
        var formulario = new Formulario
        {
            Nome = string.IsNullOrWhiteSpace(dto.Nome) ? "Anônima" : dto.Nome.Trim(),
            Telefone = dto.Telefone?.Trim() ?? string.Empty,
            Email = dto.Email,
            Descricao = dto.Descricao,
            ViolenciaFisica = dto.ViolenciaFisica,
            Ameaca = dto.Ameaca,
            Dependentes = dto.Dependentes,
            ConviveAgressor = dto.ConviveAgressor,
            DependenciaFinanceira = dto.DependenciaFinanceira
        };

        var (pontuacao, nivel) = _triagem.Calcular(formulario);
        formulario.Pontuacao = pontuacao;
        formulario.NivelRisco = nivel;

        _db.Formularios.Add(formulario);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(Criar), new { id = formulario.Id }, new
        {
            id = formulario.Id,
            nivelRisco = formulario.NivelRisco,
            pontuacao = formulario.Pontuacao,
            mensagem = "Triagem registrada com sucesso."
        });
    }
}
