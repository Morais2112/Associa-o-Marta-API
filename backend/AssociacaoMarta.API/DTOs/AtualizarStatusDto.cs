using System.ComponentModel.DataAnnotations;

namespace AssociacaoMarta.API.DTOs;

public class AtualizarStatusDto
{
    [Required]
    [RegularExpression("^(pendente|em_atendimento|finalizado)$",
        ErrorMessage = "Status deve ser: pendente, em_atendimento ou finalizado")]
    public string Status { get; set; } = string.Empty;
}
