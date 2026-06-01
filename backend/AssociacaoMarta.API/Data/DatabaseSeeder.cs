using AssociacaoMarta.API.Models;
using Microsoft.EntityFrameworkCore;

namespace AssociacaoMarta.API.Data;

public static class DatabaseSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        // Cria as tabelas se não existirem (EnsureCreated respeita o modelo atual)
        await db.Database.EnsureCreatedAsync();

        // Cria admin padrão se não houver nenhum
        if (!await db.Administradores.AnyAsync())
        {
            db.Administradores.Add(new Administrador
            {
                Nome = "Administrador",
                Email = "admin@associacaomarta.org",
                SenhaHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                NivelAcesso = "admin"
            });

            await db.SaveChangesAsync();
        }
    }
}
