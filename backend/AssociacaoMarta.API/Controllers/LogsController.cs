using AssociacaoMarta.API.Data;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AssociacaoMarta.API.Controllers;

[ApiController]
[Route("logs")]
[Authorize]
public class LogsController : ControllerBase
{
    private readonly AppDbContext _db;

    public LogsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> Listar(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > 100) pageSize = 20;

        var query = _db.Logs.OrderByDescending(l => l.CriadoEm);

        var total = await query.CountAsync();

        var logs = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(l => new { l.Id, l.Usuario, l.Acao, l.CriadoEm })
            .ToListAsync();

        return Ok(new
        {
            total,
            pagina = page,
            tamanhoPagina = pageSize,
            totalPaginas = (int)Math.Ceiling((double)total / pageSize),
            dados = logs
        });
    }
}
