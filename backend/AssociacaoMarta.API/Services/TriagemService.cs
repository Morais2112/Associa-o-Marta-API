using AssociacaoMarta.API.Models;

namespace AssociacaoMarta.API.Services;

public class TriagemService
{
    public (int pontuacao, string nivelRisco) Calcular(Formulario f)
    {
        int pontos = 0;

        if (f.ViolenciaFisica) pontos += 10;
        if (f.Ameaca) pontos += 10;
        if (f.ConviveAgressor) pontos += 8;
        if (f.Dependentes) pontos += 5;
        if (f.DependenciaFinanceira) pontos += 4;

        string nivel = pontos switch
        {
            <= 15 => "baixo",
            <= 30 => "medio",
            _ => "alto"
        };

        return (pontos, nivel);
    }
}
