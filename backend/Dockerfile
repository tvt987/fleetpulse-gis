# syntax=docker/dockerfile:1

FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY FleetPulse.sln ./
COPY src/FleetPulse.Domain/FleetPulse.Domain.csproj src/FleetPulse.Domain/
COPY src/FleetPulse.Api/FleetPulse.Api.csproj src/FleetPulse.Api/
COPY tests/FleetPulse.Api.Tests/FleetPulse.Api.Tests.csproj tests/FleetPulse.Api.Tests/
RUN dotnet restore src/FleetPulse.Api/FleetPulse.Api.csproj

COPY src/ src/
RUN dotnet publish src/FleetPulse.Api/FleetPulse.Api.csproj \
    -c Release \
    -o /app/publish \
    --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

ENV ASPNETCORE_URLS=http://+:8080
ENV ASPNETCORE_ENVIRONMENT=Production

RUN adduser --disabled-password --gecos "" appuser
COPY --from=build /app/publish ./
USER appuser

EXPOSE 8080
HEALTHCHECK --interval=20s --timeout=3s --start-period=10s --retries=3 \
  CMD curl -fsS http://127.0.0.1:8080/health || exit 1

ENTRYPOINT ["dotnet", "FleetPulse.Api.dll"]
