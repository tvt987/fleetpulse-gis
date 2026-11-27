using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using FleetPulse.Domain.Models;
using FleetPulse.Domain.Services;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace FleetPulse.Api.Tests;

public sealed class ColdChainAndElectrificationTests : IClassFixture<WebApplicationFactory<Program>>
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() },
    };

    private readonly WebApplicationFactory<Program> _factory;

    public ColdChainAndElectrificationTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
    }

    [Fact]
    public void ComputeMeanKineticTemperatureC_WeightsHotExcursionsAboveArithmeticMean()
    {
        double[] temps = [-18.5, -18.5, -18.5, -18.5, 12.0, 18.0];
        var arithmetic = temps.Average();
        var mkt = ColdChainThermalSimulator.ComputeMeanKineticTemperatureC(temps);

        Assert.True(mkt > arithmetic);
        Assert.Equal(4.5, ColdChainThermalSimulator.ComputeMeanKineticTemperatureC([4.5, 4.5, 4.5]), precision: 2);
    }

    [Fact]
    public void ColdChainSimulator_KeepsFrozenNominalWithoutFault()
    {
        var result = ColdChainThermalSimulator.Simulate(new ColdChainThermalSimulateRequest(
            Profile: ThermalCargoProfileId.FrozenPharmaSeafood,
            AmbientTempC: 34.0,
            DoorOpenMinPerStop: 5.0,
            FaultMode: ThermalFaultMode.None));

        Assert.Equal(109, result.Points.Count);
        Assert.Equal(0, result.CriticalBreachMinutes);
        Assert.Null(result.TimeToBreachMin);
        Assert.Equal(SpoilageRiskLevel.Low, result.SpoilageRiskLevel);
        Assert.True(result.MeanKineticTempC < -15.0);
    }

    [Fact]
    public void ColdChainSimulator_ComputesBreachCountdownAndCriticalRiskOnReeferFault()
    {
        var result = ColdChainThermalSimulator.Simulate(new ColdChainThermalSimulateRequest(
            Profile: ThermalCargoProfileId.VaccineBiologics,
            AmbientTempC: 34.0,
            DoorOpenMinPerStop: 6.0,
            FaultMode: ThermalFaultMode.ReeferFault,
            FaultStartMin: 180));

        Assert.NotNull(result.TimeToBreachMin);
        Assert.InRange(result.TimeToBreachMin!.Value, 10, 45);
        Assert.True(result.CriticalBreachMinutes > 250);
        Assert.Equal(SpoilageRiskLevel.Critical, result.SpoilageRiskLevel);
        Assert.True(result.MeanKineticTempC > 8.0);
        Assert.True(result.CargoValueAtRiskVnd > 500_000_000);
    }

    [Fact]
    public void ColdChainSimulator_EmergencyRerouteMitigatesBreachAndRescuesCargoValue()
    {
        var unmitigated = ColdChainThermalSimulator.Simulate(new ColdChainThermalSimulateRequest(
            Profile: ThermalCargoProfileId.VaccineBiologics,
            AmbientTempC: 34.0,
            DoorOpenMinPerStop: 6.0,
            FaultMode: ThermalFaultMode.ReeferFault,
            VehiclePosition: new LatLng(10.7795, 106.7315),
            EmergencyReroute: false));

        var mitigated = ColdChainThermalSimulator.Simulate(new ColdChainThermalSimulateRequest(
            Profile: ThermalCargoProfileId.VaccineBiologics,
            AmbientTempC: 34.0,
            DoorOpenMinPerStop: 6.0,
            FaultMode: ThermalFaultMode.ReeferFault,
            VehiclePosition: new LatLng(10.7795, 106.7315),
            EmergencyReroute: true));

        Assert.True(mitigated.EmergencyRerouted);
        Assert.NotNull(mitigated.RerouteArrivalMinute);
        Assert.True(mitigated.CriticalBreachMinutes < unmitigated.CriticalBreachMinutes);
        Assert.True(mitigated.FinalTempC < 6.0);
        Assert.True(mitigated.MitigatedValueRescuedVnd > 500_000_000);
        Assert.True(mitigated.MitigatedBreachMinutesAvoided > 250);
    }

    [Fact]
    public void FindNearestColdDepot_SelectsCatLaiNearPortAndTanSonNhatNearAirport()
    {
        var portMatch = ColdChainThermalSimulator.FindNearestColdDepot(new LatLng(10.764, 106.790));
        var airportMatch = ColdChainThermalSimulator.FindNearestColdDepot(new LatLng(10.813, 106.665));

        Assert.Equal("DEPOT-CL-02", portMatch.DepotId);
        Assert.Equal("DEPOT-TSN-03", airportMatch.DepotId);
        Assert.True(portMatch.RoadDistanceKm < 2.0);
    }

    [Fact]
    public async Task PostColdChainThermalSimulate_ReturnsComplete9HourCurveAndMktMetrics()
    {
        using var client = _factory.CreateClient();
        var req = new ColdChainThermalSimulateRequest(
            Profile: ThermalCargoProfileId.FrozenPharmaSeafood,
            AmbientTempC: 35.0,
            DoorOpenMinPerStop: 7.0,
            FaultMode: ThermalFaultMode.ReeferFault,
            FaultStartMin: 180,
            EmergencyReroute: false);

        var response = await client.PostAsJsonAsync("/api/v1/coldchain/thermal-simulate", req, JsonOptions);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var body = await response.Content.ReadFromJsonAsync<ColdChainThermalSimulateResponse>(JsonOptions);
        Assert.NotNull(body);
        Assert.Equal("FRZ-18", body!.ProfileCode);
        Assert.Equal(109, body.Points.Count);
        Assert.Equal(SpoilageRiskLevel.Critical, body.SpoilageRiskLevel);
        Assert.NotNull(body.TimeToBreachMin);
        Assert.True(body.MeanKineticTempC > body.ArithmeticMeanTempC);
        Assert.True(body.CargoValueAtRiskUsd > 0);
    }

    [Fact]
    public async Task PostColdChainThermalSimulate_ModelsDoorAjarAndFreshProduceOverHttp()
    {
        using var client = _factory.CreateClient();
        var req = new ColdChainThermalSimulateRequest(
            Profile: ThermalCargoProfileId.FreshProduce,
            AmbientTempC: 36.0,
            DoorOpenMinPerStop: 8.0,
            FaultMode: ThermalFaultMode.DoorAjar,
            FaultStartMin: 150,
            EmergencyReroute: true);

        var response = await client.PostAsJsonAsync("/api/v1/coldchain/thermal-simulate", req, JsonOptions);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var body = await response.Content.ReadFromJsonAsync<ColdChainThermalSimulateResponse>(JsonOptions);
        Assert.NotNull(body);
        Assert.Equal("PRD-12", body!.ProfileCode);
        Assert.True(body.EmergencyRerouted);
        Assert.True(body.MitigatedBreachMinutesAvoided > 0);
    }

    [Fact]
    public async Task PostColdChainThermalSimulate_ReturnsBadRequest_WhenAmbientOrDoorOutOfBounds()
    {
        using var client = _factory.CreateClient();
        var badReq = new ColdChainThermalSimulateRequest(
            Profile: ThermalCargoProfileId.VaccineBiologics,
            AmbientTempC: 120.0,
            DoorOpenMinPerStop: -5.0,
            ShiftDurationMin: 20);

        var response = await client.PostAsJsonAsync("/api/v1/coldchain/thermal-simulate", badReq, JsonOptions);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public void FleetElectrificationAnalyzer_Computes60MonthCrossoverAndScope1VsScope2Co2e()
    {
        var roi = FleetElectrificationAnalyzer.Evaluate(new FleetElectrificationRoiRequest(
            FleetSize: 15,
            DailyKmPerVan: 145.0,
            DieselPriceVndPerLiter: 21_500,
            EvnTariffVndPerKwh: 2_850,
            UrbanRegenBonusPct: 18.0));

        Assert.Equal(61, roi.MonthlySeries.Count);
        Assert.NotNull(roi.BreakevenMonth);
        Assert.InRange(roi.BreakevenMonth!.Value, 12, 48);
        Assert.True(roi.AnnualFuelEnergySavingsVnd > 1_000_000_000);
        Assert.True(roi.AnnualScope1DieselCo2eTonnes > roi.AnnualScope2EvGridCo2eTonnes);
        Assert.Equal(
            Math.Round(roi.AnnualScope1DieselCo2eTonnes - roi.AnnualScope2EvGridCo2eTonnes, 2),
            roi.AnnualNetCo2eAvoidedTonnes);
        Assert.True(roi.FiveYearNetTcoSavingsVnd > 0);

        // Exact crossover transition verified on monthly curve
        var bm = roi.BreakevenMonth.Value;
        Assert.True(roi.MonthlySeries[bm - 1].EvCumulativeVnd > roi.MonthlySeries[bm - 1].DieselCumulativeVnd);
        Assert.True(roi.MonthlySeries[bm].EvCumulativeVnd <= roi.MonthlySeries[bm].DieselCumulativeVnd);
    }

    [Fact]
    public void FleetElectrificationAnalyzer_ImprovesCo2eAndPaybackWithUrbanRegenBonus()
    {
        var noRegen = FleetElectrificationAnalyzer.Evaluate(new FleetElectrificationRoiRequest(
            UrbanRegenBonusPct: 0.0));
        var withRegen = FleetElectrificationAnalyzer.Evaluate(new FleetElectrificationRoiRequest(
            UrbanRegenBonusPct: 24.0));

        Assert.True(withRegen.EffectiveEvKwhPer100Km < noRegen.EffectiveEvKwhPer100Km);
        Assert.True(withRegen.AnnualNetCo2eAvoidedTonnes > noRegen.AnnualNetCo2eAvoidedTonnes);
        Assert.True(withRegen.BreakevenExactMonth < noRegen.BreakevenExactMonth);
    }

    [Fact]
    public void FleetElectrificationAnalyzer_ReturnsNullBreakevenBeyond60MonthsForLowUtilizationFleet()
    {
        var slow = FleetElectrificationAnalyzer.Evaluate(new FleetElectrificationRoiRequest(
            FleetSize: 10,
            DailyKmPerVan: 25.0,
            EvnTariffVndPerKwh: 5_500));

        Assert.Null(slow.BreakevenMonth);
        Assert.True(slow.FiveYearNetTcoSavingsVnd < 0);
    }

    [Fact]
    public async Task PostFleetElectrificationRoi_ReturnsFull60MonthCrossoverPayload()
    {
        using var client = _factory.CreateClient();
        var req = new FleetElectrificationRoiRequest(
            FleetSize: 20,
            DailyKmPerVan: 160.0,
            DieselPriceVndPerLiter: 22_000,
            EvnTariffVndPerKwh: 2_850,
            UrbanRegenBonusPct: 20.0);

        var response = await client.PostAsJsonAsync("/api/v1/fleet/electrification-roi", req, JsonOptions);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);

        var body = await response.Content.ReadFromJsonAsync<FleetElectrificationRoiResponse>(JsonOptions);
        Assert.NotNull(body);
        Assert.Equal(20, body!.FleetSize);
        Assert.Equal(61, body.MonthlySeries.Count);
        Assert.NotNull(body.BreakevenMonth);
        Assert.True(body.AnnualFuelEnergySavingsUsd > 50_000);
        Assert.True(body.AnnualNetCo2eAvoidedTonnes > 100.0);
        Assert.True(body.FiveYearNetTcoSavingsUsd > 0);
    }

    [Fact]
    public async Task PostFleetElectrificationRoi_ScalesLinearlyFrom5To50VansWithSameBreakeven()
    {
        using var client = _factory.CreateClient();
        var res5 = await client.PostAsJsonAsync("/api/v1/fleet/electrification-roi",
            new FleetElectrificationRoiRequest(FleetSize: 5, DailyKmPerVan: 150.0), JsonOptions);
        var res50 = await client.PostAsJsonAsync("/api/v1/fleet/electrification-roi",
            new FleetElectrificationRoiRequest(FleetSize: 50, DailyKmPerVan: 150.0), JsonOptions);

        Assert.Equal(HttpStatusCode.OK, res5.StatusCode);
        Assert.Equal(HttpStatusCode.OK, res50.StatusCode);

        var p5 = await res5.Content.ReadFromJsonAsync<FleetElectrificationRoiResponse>(JsonOptions);
        var p50 = await res50.Content.ReadFromJsonAsync<FleetElectrificationRoiResponse>(JsonOptions);

        Assert.Equal(p5!.BreakevenMonth, p50!.BreakevenMonth);
        Assert.Equal(p5.AnnualFleetKm * 10, p50.AnnualFleetKm);
        Assert.InRange(p50.AnnualNetCo2eAvoidedTonnes, p5.AnnualNetCo2eAvoidedTonnes * 9.95, p5.AnnualNetCo2eAvoidedTonnes * 10.05);
    }

    [Fact]
    public async Task PostFleetElectrificationRoi_ReturnsBadRequest_WhenParametersInvalid()
    {
        using var client = _factory.CreateClient();
        var invalidReq = new FleetElectrificationRoiRequest(
            FleetSize: 0,
            DailyKmPerVan: 5.0,
            UrbanRegenBonusPct: 90.0,
            DieselPriceVndPerLiter: 100);

        var response = await client.PostAsJsonAsync("/api/v1/fleet/electrification-roi", invalidReq, JsonOptions);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
