using AssociacaoMarta.API.Data;
using AssociacaoMarta.API.DTOs;
using AssociacaoMarta.API.Models;
using AssociacaoMarta.API.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

namespace AssociacaoMarta.API.Controllers;

[ApiController]
[Route("login")]
[EnableRateLimiting("login")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly JwtService _jwt;

    public AuthController(AppDbContext db, JwtService jwt)
    {
        _db = db;
        _jwt = jwt;
    }

    [HttpPost]
    public async Task<IActionResult> Login([FromBody] LoginDto dto)
    {
        var admin = await _db.Administradores
            .FirstOrDefaultAsync(a => a.Email == dto.Email);

        if (admin == null || !BCrypt.Net.BCrypt.Verify(dto.Senha, admin.SenhaHash))
            return Unauthorized(new { mensagem = "Credenciais inválidas." });

        var token = _jwt.GerarToken(admin);

        _db.Logs.Add(new Log
        {
            Usuario = admin.Email,
            Acao = "Login realizado"
        });
        await _db.SaveChangesAsync();

        return Ok(new
        {
            token,
            nome = admin.Nome,
            email = admin.Email,
            nivelAcesso = admin.NivelAcesso
        });
    }
}
