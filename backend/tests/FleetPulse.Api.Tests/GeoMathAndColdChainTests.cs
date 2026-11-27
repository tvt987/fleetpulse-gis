using FleetPulse.Api.Services;
using FleetPulse.Domain.Models;
using FleetPulse.Domain.Services;
using Xunit;

namespace FleetPulse.Api.Tests;

public sealed class GeoMathAndColdChainTests
{
    [Fact]
    public void HaversineDistanceKm_ReturnsZero_ForIdenticalPoints()
    {
        var pt = new LatLng(10.8935, 106.7475);
        Assert.Equal(0.0, GeoMathCalculator.HaversineDistanceKm(pt, pt));
    }

    [Fact]
    public void HaversineDistanceKm_MatchesHoChiMinhToHanoi_WithinExpectedTolerance()
    {
        var hcmc = new LatLng(10.7769, 106.7009);
        var hanoi = new LatLng(21.0278, 105.8342);
        var distKm = GeoMathCalculator.HaversineDistanceKm(hcmc, hanoi);

        Assert.InRange(distKm, 1135.0, 1152.0);
        Assert.Equal(distKm, GeoMathCalculator.HaversineDistanceKm(hanoi, hcmc), precision: 6);
    }

    [Fact]
    public void HaversineDistanceKm_MatchesOneDegreeEquatorLongitude()
    {
        var distKm = GeoMathCalculator.HaversineDistanceKm(new LatLng(0, 0), new LatLng(0, 1));
        Assert.InRange(distKm, 111.15, 111.25);
    }

    [Fact]
    public void RoadDistanceKm_AppliesTortuosityAndRejectsNonPositiveFactor()
    {
        var a = new LatLng(10.8935, 106.7475);
        var b = new LatLng(10.7615, 106.7918);
        var greatCircle = GeoMathCalculator.HaversineDistanceKm(a, b);
        var road = GeoMathCalculator.RoadDistanceKm(a, b);

        Assert.Equal(greatCircle * 1.28, road, precision: 6);
        Assert.Throws<ArgumentOutOfRangeException>(() => GeoMathCalculator.RoadDistanceKm(a, b, 0));
    }

    [Fact]
    public void CalculateBearingDeg_MatchesCardinalDirections()
    {
        var origin = new LatLng(10.8, 106.7);
        Assert.InRange(GeoMathCalculator.CalculateBearingDeg(origin, new LatLng(10.9, 106.7)), 0.0, 0.1);
        Assert.InRange(GeoMathCalculator.CalculateBearingDeg(origin, new LatLng(10.8, 106.8)), 89.5, 90.5);
        Assert.InRange(GeoMathCalculator.CalculateBearingDeg(origin, new LatLng(10.7, 106.7)), 179.9, 180.1);
        Assert.InRange(GeoMathCalculator.CalculateBearingDeg(origin, new LatLng(10.8, 106.6)), 269.5, 270.5);
    }

    [Fact]
    public void GeofenceContainment_DetectsCircularPortAndPolygonDistrict1Accurately()
    {
        var catLaiInside = new LatLng(10.7610, 106.7950);
        var cbdInside = new LatLng(10.7755, 106.6970);
        var farOutside = new LatLng(10.7000, 106.6000);

        var catLaiMatches = GeoMathCalculator.FindActiveGeofences(catLaiInside, CorridorSeedData.CorridorGeofences);
        var cbdMatches = GeoMathCalculator.FindActiveGeofences(cbdInside, CorridorSeedData.CorridorGeofences);
        var outsideMatches = GeoMathCalculator.FindActiveGeofences(farOutside, CorridorSeedData.CorridorGeofences);

        Assert.Contains(catLaiMatches, z => z.Id == "GF-CATLAI");
        Assert.Contains(cbdMatches, z => z.Id == "GF-CBD");
        Assert.Empty(outsideMatches);
    }

    [Fact]
    public void EvaluateThermal_ClassifiesFrozenAndChilledNominalWarningAndBreach()
    {
        var frozenNominal = ColdChainTelemetryAnalyzer.EvaluateThermal(ColdChainClass.Frozen, -18.5, false, false);
        var frozenWarning = ColdChainTelemetryAnalyzer.EvaluateThermal(ColdChainClass.Frozen, -13.5, true, false);
        var frozenBreach = ColdChainTelemetryAnalyzer.EvaluateThermal(ColdChainClass.Frozen, -9.8, false, true);
        var chilledBreach = ColdChainTelemetryAnalyzer.EvaluateThermal(ColdChainClass.Chilled, 9.4, false, true);

        Assert.Equal(ThermalComplianceStatus.Nominal, frozenNominal.Status);
        Assert.Equal(BreachSeverity.None, frozenNominal.Severity);

        Assert.Equal(ThermalComplianceStatus.Warning, frozenWarning.Status);
        Assert.Equal(BreachSeverity.Warning, frozenWarning.Severity);

        Assert.Equal(ThermalComplianceStatus.Breach, frozenBreach.Status);
        Assert.Equal(BreachSeverity.Critical, frozenBreach.Severity);

        Assert.Equal(ThermalComplianceStatus.Breach, chilledBreach.Status);
        Assert.Equal(BreachSeverity.Critical, chilledBreach.Severity);
    }

    [Fact]
    public void EvaluateThermal_ProjectsNewtonWarmingDuringCompressorFault()
    {
        var faulted = ColdChainTelemetryAnalyzer.EvaluateThermal(ColdChainClass.Frozen, -17.0, false, compressorFault: true);
        var healthy = ColdChainTelemetryAnalyzer.EvaluateThermal(ColdChainClass.Frozen, -14.0, false, compressorFault: false);

        Assert.True(faulted.ProjectedTempIn15MinC > -5.0);
        Assert.True(faulted.EstimatedDriftPerMinC > 0);
        Assert.Equal(BreachSeverity.Warning, faulted.Severity);

        // Healthy closed-door PID compressor pulls warm cargo back down toward -18.5C
        Assert.True(healthy.ProjectedTempIn15MinC < -17.5);
        Assert.True(healthy.EstimatedDriftPerMinC < 0);
    }
}
