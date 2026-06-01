using System.Text;
using System.Threading.RateLimiting;
using AssociacaoMarta.API.Data;
using AssociacaoMarta.API.Security;
using AssociacaoMarta.API.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

var jwtSecret = builder.Configuration["Jwt:Secret"]!;
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret))
        };
    });

builder.Services.AddAuthorization();

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
    ?? new[] { "http://localhost:5173" };

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

// Rate limiting anti força-bruta: no máx. 5 tentativas de login por minuto/IP.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("login", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "desconhecido",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0
            }));
});

builder.Services.AddScoped<JwtService>();
builder.Services.AddScoped<TriagemService>();
builder.Services.AddControllers();

var app = builder.Build();

// Cria banco e admin padrão na primeira execução.
// Retry: no Docker o Postgres pode ainda não estar aceitando conexões no boot.
await InicializarBancoComRetryAsync(app);

app.UseRateLimiter();
app.UseCors("FrontendPolicy");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

static async Task InicializarBancoComRetryAsync(WebApplication app)
{
    const int maxTentativas = 15;
    var logger = app.Services.GetRequiredService<ILoggerFactory>().CreateLogger("Startup");

    for (var tentativa = 1; tentativa <= maxTentativas; tentativa++)
    {
        try
        {
            using var scope = app.Services.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            await DatabaseSeeder.SeedAsync(db);
            logger.LogInformation("Banco de dados inicializado com sucesso.");
            return;
        }
        catch (Exception ex) when (tentativa < maxTentativas)
        {
            logger.LogWarning("Banco indisponível (tentativa {Tentativa}/{Max}): {Erro}. Tentando novamente em 3s...",
                tentativa, maxTentativas, ex.Message);
            await Task.Delay(TimeSpan.FromSeconds(3));
        }
    }
}
