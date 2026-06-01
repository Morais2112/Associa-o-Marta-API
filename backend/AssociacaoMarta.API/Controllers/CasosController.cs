using AssociacaoMarta.API.Data;
using AssociacaoMarta.API.DTOs;
using AssociacaoMarta.API.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace AssociacaoMarta.API.Controllers;

[ApiController]
[Route("casos")]
[Authorize]
public class CasosController : ControllerBase
{
    private readonly AppDbContext _db;

    public CasosController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> Listar(
        [FromQuery] string? prioridade,
        [FromQuery] string? status,
        [FromQuery] string? data,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
    {
        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > 100) pageSize = 10;

        var query = _db.Formularios.AsQueryable();

        if (!string.IsNullOrEmpty(prioridade))
            query = query.Where(f => f.NivelRisco == prioridade);

        if (!string.IsNullOrEmpty(status))
            query = query.Where(f => f.Status == status);

        if (!string.IsNullOrEmpty(data) && DateTime.TryParse(data, out var dataParsed))
            query = query.Where(f => f.CriadoEm.Date == dataParsed.Date);

        var ordenada = query
            .OrderBy(f => f.NivelRisco == "alto" ? 0 : f.NivelRisco == "medio" ? 1 : 2)
            .ThenByDescending(f => f.CriadoEm);

        var total = await ordenada.CountAsync();

        var casos = await ordenada
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new
            {
                f.Id,
                f.Nome,
                f.Telefone,
                f.Email,
                f.NivelRisco,
                f.Pontuacao,
                f.Status,
                f.CriadoEm,
                f.ViolenciaFisica,
                f.Ameaca,
                f.Dependentes,
                f.ConviveAgressor,
                f.DependenciaFinanceira,
                f.Descricao
            })
            .ToListAsync();

        return Ok(new
        {
            total,
            pagina = page,
            tamanhoPagina = pageSize,
            totalPaginas = (int)Math.Ceiling((double)total / pageSize),
            dados = casos
        });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> Buscar(Guid id)
    {
        var caso = await _db.Formularios.FindAsync(id);
        if (caso == null) return NotFound(new { mensagem = "Caso não encontrado." });
        return Ok(caso);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> AtualizarStatus(Guid id, [FromBody] AtualizarStatusDto dto)
    {
        var caso = await _db.Formularios.FindAsync(id);
        if (caso == null) return NotFound(new { mensagem = "Caso não encontrado." });

        var statusAnterior = caso.Status;
        caso.Status = dto.Status;

        var email = User.FindFirstValue(ClaimTypes.Email) ?? "desconhecido";
        _db.Logs.Add(new Log
        {
            Usuario = email,
            Acao = $"Status do caso {id} alterado de '{statusAnterior}' para '{dto.Status}'"
        });

        await _db.SaveChangesAsync();
        return Ok(new { mensagem = "Status atualizado com sucesso.", status = caso.Status });
    }
}
