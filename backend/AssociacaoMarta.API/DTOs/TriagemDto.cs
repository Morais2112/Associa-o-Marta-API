using System.ComponentModel.DataAnnotations;

namespace AssociacaoMarta.API.DTOs;

public class TriagemDto
{
    // Nome e telefone são opcionais: o formulário permite envio anônimo (LGPD).
    [MaxLength(120)]
    public string? Nome { get; set; }

    [MaxLength(20)]
    public string? Telefone { get; set; }

    [EmailAddress]
    [MaxLength(150)]
    public string? Email { get; set; }

    public string? Descricao { get; set; }

    public bool ViolenciaFisica { get; set; }
    public bool Ameaca { get; set; }
    public bool Dependentes { get; set; }
    public bool ConviveAgressor { get; set; }
    public bool DependenciaFinanceira { get; set; }
}
