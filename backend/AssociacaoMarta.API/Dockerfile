# ---- Build ----
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY ["AssociacaoMarta.API.csproj", "./"]
RUN dotnet restore "AssociacaoMarta.API.csproj"

COPY . .
RUN dotnet publish "AssociacaoMarta.API.csproj" -c Release -o /app/publish /p:UseAppHost=false

# ---- Runtime ----
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app

# Escuta na porta 8080 dentro do container (proxy do nginx aponta para cá).
ENV ASPNETCORE_HTTP_PORTS=8080
EXPOSE 8080

# Roda como usuário não-root (boa prática de segurança).
USER $APP_UID

COPY --from=build /app/publish .
ENTRYPOINT ["dotnet", "AssociacaoMarta.API.dll"]
