using AssociacaoMarta.API.Models;
using Microsoft.EntityFrameworkCore;

namespace AssociacaoMarta.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Administrador> Administradores => Set<Administrador>();
    public DbSet<Formulario> Formularios => Set<Formulario>();
    public DbSet<Log> Logs => Set<Log>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Administrador>()
            .HasIndex(a => a.Email)
            .IsUnique();
    }
}
