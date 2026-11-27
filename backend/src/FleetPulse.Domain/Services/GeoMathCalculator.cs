using FleetPulse.Domain.Models;

namespace FleetPulse.Domain.Services;

/// <summary>
/// Pure geodesy & spatial geometry engine implementing exact WGS84 Haversine
/// great-circle math, forward azimuth bearings, and circular / ray-casting polygon geofencing.
/// </summary>
public static class GeoMathCalculator
{
    public const double EarthRadiusKm = 6371.0088;
    public const double DefaultRoadTortuosity = 1.28;

    private const double DegToRad = Math.PI / 180.0;
    private const double RadToDeg = 180.0 / Math.PI;

    public static double HaversineDistanceKm(LatLng a, LatLng b)
    {
        if (Math.Abs(a.Lat - b.Lat) < 1e-12 && Math.Abs(a.Lng - b.Lng) < 1e-12)
        {
            return 0.0;
        }

        var dLat = (b.Lat - a.Lat) * DegToRad;
        var dLng = (b.Lng - a.Lng) * DegToRad;
        var lat1 = a.Lat * DegToRad;
        var lat2 = b.Lat * DegToRad;

        var sinDLat = Math.Sin(dLat / 2.0);
        var sinDLng = Math.Sin(dLng / 2.0);

        var h = sinDLat * sinDLat + Math.Cos(lat1) * Math.Cos(lat2) * sinDLng * sinDLng;
        var clampedH = Math.Clamp(h, 0.0, 1.0);
        var c = 2.0 * Math.Atan2(Math.Sqrt(clampedH), Math.Sqrt(1.0 - clampedH));
        return EarthRadiusKm * c;
    }

    public static double RoadDistanceKm(
        LatLng a,
        LatLng b,
        double tortuosityFactor = DefaultRoadTortuosity)
    {
        if (tortuosityFactor <= 0.0)
        {
            throw new ArgumentOutOfRangeException(
                nameof(tortuosityFactor),
                "Tortuosity factor must be strictly positive.");
        }

        return HaversineDistanceKm(a, b) * tortuosityFactor;
    }

    public static double CalculateBearingDeg(LatLng from, LatLng to)
    {
        if (Math.Abs(from.Lat - to.Lat) < 1e-12 && Math.Abs(from.Lng - to.Lng) < 1e-12)
        {
            return 0.0;
        }

        var lat1 = from.Lat * DegToRad;
        var lat2 = to.Lat * DegToRad;
        var dLng = (to.Lng - from.Lng) * DegToRad;

        var y = Math.Sin(dLng) * Math.Cos(lat2);
        var x = Math.Cos(lat1) * Math.Sin(lat2) -
                Math.Sin(lat1) * Math.Cos(lat2) * Math.Cos(dLng);

        var rawDeg = Math.Atan2(y, x) * RadToDeg;
        return (rawDeg + 360.0) % 360.0;
    }

    public static bool IsPointInCircleGeofence(LatLng point, LatLng center, double radiusKm)
    {
        if (radiusKm < 0.0) return false;
        return HaversineDistanceKm(point, center) <= radiusKm;
    }

    private static bool IsPointOnSegment(LatLng p, LatLng a, LatLng b, double eps = 1e-9)
    {
        var cross = (p.Lat - a.Lat) * (b.Lng - a.Lng) - (p.Lng - a.Lng) * (b.Lat - a.Lat);
        if (Math.Abs(cross) > eps) return false;

        var dot = (p.Lng - a.Lng) * (b.Lng - a.Lng) + (p.Lat - a.Lat) * (b.Lat - a.Lat);
        if (dot < -eps) return false;

        var sqLen = (b.Lng - a.Lng) * (b.Lng - a.Lng) + (b.Lat - a.Lat) * (b.Lat - a.Lat);
        return dot <= sqLen + eps;
    }

    public static bool IsPointInPolygonGeofence(LatLng point, IReadOnlyList<LatLng> vertices)
    {
        if (vertices.Count < 3) return false;

        var inside = false;
        for (int i = 0, j = vertices.Count - 1; i < vertices.Count; j = i++)
        {
            var vi = vertices[i];
            var vj = vertices[j];

            if (IsPointOnSegment(point, vj, vi))
            {
                return true;
            }

            var intersect = (vi.Lat > point.Lat) != (vj.Lat > point.Lat) &&
                            point.Lng < ((vj.Lng - vi.Lng) * (point.Lat - vi.Lat)) / (vj.Lat - vi.Lat) + vi.Lng;

            if (intersect)
            {
                inside = !inside;
            }
        }

        return inside;
    }

    public static LatLng GetGeofenceCenter(GeofenceZone zone)
    {
        if (zone.Center is not null)
        {
            return zone.Center;
        }

        if (zone.Vertices is { Count: > 0 } verts)
        {
            var avgLat = verts.Average(v => v.Lat);
            var avgLng = verts.Average(v => v.Lng);
            return new LatLng(avgLat, avgLng);
        }

        return new LatLng(0, 0);
    }

    public static bool IsPointInGeofence(LatLng point, GeofenceZone zone)
    {
        if (zone.GeometryType == GeofenceGeometryType.Circle && zone.Center is not null)
        {
            return IsPointInCircleGeofence(point, zone.Center, zone.RadiusKm);
        }

        if (zone.GeometryType == GeofenceGeometryType.Polygon && zone.Vertices is not null)
        {
            return IsPointInPolygonGeofence(point, zone.Vertices);
        }

        return false;
    }

    public static IReadOnlyList<GeofenceZone> FindActiveGeofences(
        LatLng point,
        IReadOnlyList<GeofenceZone> zones)
    {
        var active = new List<GeofenceZone>();
        foreach (var zone in zones)
        {
            if (IsPointInGeofence(point, zone))
            {
                active.Add(zone);
            }
        }

        return active;
    }
}
