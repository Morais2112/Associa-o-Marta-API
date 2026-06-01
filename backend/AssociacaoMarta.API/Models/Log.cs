using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AssociacaoMarta.API.Models;

[Table("logs")]
public class Log
{
    [Key]
    [Column("id")]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Column("usuario")]
    [MaxLength(100)]
    public string Usuario { get; set; } = string.Empty;

    [Column("acao")]
    public string Acao { get; set; } = string.Empty;

    [Column("criado_em")]
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
