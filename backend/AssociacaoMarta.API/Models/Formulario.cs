using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace AssociacaoMarta.API.Models;

[Table("formularios")]
public class Formulario
{
    [Key]
    [Column("id")]
    public Guid Id { get; set; } = Guid.NewGuid();

    [Column("nome")]
    [MaxLength(120)]
    public string Nome { get; set; } = string.Empty;

    [Column("telefone")]
    [MaxLength(20)]
    public string Telefone { get; set; } = string.Empty;

    [Column("email")]
    [MaxLength(150)]
    public string? Email { get; set; }

    [Column("descricao")]
    public string? Descricao { get; set; }

    [Column("violencia_fisica")]
    public bool ViolenciaFisica { get; set; }

    [Column("ameaca")]
    public bool Ameaca { get; set; }

    [Column("dependentes")]
    public bool Dependentes { get; set; }

    [Column("convive_agressor")]
    public bool ConviveAgressor { get; set; }

    [Column("dependencia_financeira")]
    public bool DependenciaFinanceira { get; set; }

    [Column("pontuacao")]
    public int Pontuacao { get; set; }

    [Column("nivel_risco")]
    [MaxLength(20)]
    public string NivelRisco { get; set; } = string.Empty;

    [Column("status")]
    [MaxLength(20)]
    public string Status { get; set; } = "pendente";

    [Column("criado_em")]
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
