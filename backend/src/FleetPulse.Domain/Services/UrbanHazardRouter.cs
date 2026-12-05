using FleetPulse.Domain.Models;

namespace FleetPulse.Domain.Services;

/// <summary>
/// Deterministic Hazard-Aware A* router on the 49-node Ho Chi Minh City arterial
/// graph with Pass-1 HARD ZERO-FLOODED-EDGE exclusion (1:1 parity with TS
/// urbanDroneTwinEngine.ts and verified by shared tests/golden_vectors.json).
/// </summary>
public static class UrbanHazardRouter
{
    public const double WorldScaleMetersPerUnit = 120.0;
    private static readonly int[] GridCoords = [-42, -28, -14, 0, 14, 28, 42];

    public static double DistanceXZ(double ax, double az, double bx, double bz)
        => Math.Sqrt((ax - bx) * (ax - bx) + (az - bz) * (az - bz));

    public static double PointToSegmentDistanceXZ(
        double px, double pz,
        double ax, double az,
        double bx, double bz)
    {
        var abx = bx - ax;
        var abz = bz - az;
        var abLenSq = abx * abx + abz * abz;
        if (abLenSq <= 1e-9)
        {
            return DistanceXZ(px, pz, ax, az);
        }

        var t = Math.Clamp(((px - ax) * abx + (pz - az) * abz) / abLenSq, 0.0, 1.0);
        var cx = ax + t * abx;
        var cz = az + t * abz;
        return DistanceXZ(px, pz, cx, cz);
    }

    public static (IReadOnlyList<UrbanRoadNode> Nodes, IReadOnlyList<UrbanRoadEdge> Edges) BuildUrbanRoadNetwork()
    {
        var nodes = new List<UrbanRoadNode>(49);
        var byGrid = new Dictionary<string, UrbanRoadNode>(StringComparer.Ordinal);

        for (var r = 0; r < GridCoords.Length; r++)
        {
            for (var c = 0; c < GridCoords.Length; c++)
            {
                var x = (double)GridCoords[c];
                var z = (double)GridCoords[r];
                var id = $"N_{r}_{c}";
                var isHub = r == 1 && c == 5;
                var isVertiport = (r == 2 && c == 4) || (r == 3 && c == 3);
                var node = new UrbanRoadNode(id, x, z, "HCMC", isHub, isVertiport);
                nodes.Add(node);
                byGrid[$"{r}_{c}"] = node;
            }
        }

        var edges = new List<UrbanRoadEdge>(100);
        var seen = new HashSet<string>(StringComparer.Ordinal);

        void AddEdge(UrbanRoadNode u, UrbanRoadNode v, string roadClass, string name)
        {
            var key = string.CompareOrdinal(u.Id, v.Id) < 0 ? $"{u.Id}|{v.Id}" : $"{v.Id}|{u.Id}";
            if (!seen.Add(key)) return;
            var distKm = Math.Round((DistanceXZ(u.X, u.Z, v.X, v.Z) * WorldScaleMetersPerUnit) / 1000.0, 3);
            var speed = roadClass == "EXPRESSWAY" ? 54.0 : roadClass == "BRIDGE" ? 44.0 : 36.0;
            edges.Add(new UrbanRoadEdge($"E_{u.Id}_{v.Id}", u.Id, v.Id, distKm, roadClass, speed, name));
        }

        for (var r = 0; r < GridCoords.Length; r++)
        {
            for (var c = 0; c < GridCoords.Length; c++)
            {
                var curr = byGrid[$"{r}_{c}"];
                if (c + 1 < GridCoords.Length)
                {
                    var right = byGrid[$"{r}_{c + 1}"];
                    var crossesRiver = curr.X <= 6 && right.X >= 10;
                    var isExp = r is 1 or 3 or 5;
                    var rc = crossesRiver ? "BRIDGE" : isExp ? "EXPRESSWAY" : "ARTERIAL";
                    AddEdge(curr, right, rc, $"Corridor-{r}-{c}");
                }

                if (r + 1 < GridCoords.Length)
                {
                    var down = byGrid[$"{r + 1}_{c}"];
                    var isExp = c is 1 or 3 or 5;
                    AddEdge(curr, down, isExp ? "EXPRESSWAY" : "ARTERIAL", $"Avenue-{r}-{c}");
                }
            }
        }

        (string A, string B, string Name)[] diagonals =
        [
            ("1_5", "2_4", "Dien Bien Phu Inbound"),
            ("2_4", "3_3", "Nguyen Huu Canh Express"),
            ("3_3", "4_4", "Thu Thiem Tunnel Link"),
            ("3_3", "4_2", "Vo Van Kiet Westbound"),
            ("2_2", "3_3", "Hai Ba Trung Diagonal"),
            ("1_2", "2_1", "Tan Son Nhat Air-Cargo Link"),
            ("4_4", "5_5", "Cat Lai Freight Bypass"),
            ("4_2", "5_3", "Ken Te / District 7 Ramp"),
        ];

        foreach (var (aKey, bKey, label) in diagonals)
        {
            if (byGrid.TryGetValue(aKey, out var u) && byGrid.TryGetValue(bKey, out var v))
            {
                AddEdge(u, v, "EXPRESSWAY", label);
            }
        }

        return (nodes, edges);
    }

    public static bool IsEdgeFlooded(
        UrbanRoadNode u,
        UrbanRoadNode v,
        IReadOnlyList<UrbanHazardZone> hazards)
    {
        for (var i = 0; i < hazards.Count; i++)
        {
            var hz = hazards[i];
            if (hz.Kind != UrbanHazardKind.FloodZone) continue;
            if (PointToSegmentDistanceXZ(hz.X, hz.Z, u.X, u.Z, v.X, v.Z) <= hz.RadiusUnits)
            {
                return true;
            }
        }

        return false;
    }

    public static (double Multiplier, List<string> AffectedIds) EvaluateEdgeHazardPenalty(
        UrbanRoadNode u,
        UrbanRoadNode v,
        IReadOnlyList<UrbanHazardZone> hazards)
    {
        var mult = 1.0;
        var affected = new List<string>();
        for (var i = 0; i < hazards.Count; i++)
        {
            var hz = hazards[i];
            var dist = PointToSegmentDistanceXZ(hz.X, hz.Z, u.X, u.Z, v.X, v.Z);
            if (dist <= hz.RadiusUnits)
            {
                mult = Math.Max(mult, hz.PenaltyFactor);
                affected.Add(hz.Id);
            }
            else if (dist <= hz.RadiusUnits * 1.25)
            {
                mult = Math.Max(mult, Math.Min(2.4, hz.PenaltyFactor * 0.25));
            }
        }

        return (mult, affected);
    }

    public static int CountFloodedEdgesOnPath(
        IReadOnlyList<UrbanRoadNode> nodes,
        IReadOnlyList<string> nodeIds,
        IReadOnlyList<UrbanHazardZone> hazards)
    {
        if (nodeIds.Count < 2 || hazards.Count == 0) return 0;
        var map = nodes.ToDictionary(n => n.Id, StringComparer.Ordinal);
        var count = 0;
        for (var i = 1; i < nodeIds.Count; i++)
        {
            if (map.TryGetValue(nodeIds[i - 1], out var u) &&
                map.TryGetValue(nodeIds[i], out var v) &&
                IsEdgeFlooded(u, v, hazards))
            {
                count++;
            }
        }

        return count;
    }

    public static UrbanRerouteResponse FindHazardAwarePath(
        IReadOnlyList<UrbanRoadNode> nodes,
        IReadOnlyList<UrbanRoadEdge> edges,
        string startNodeId,
        string goalNodeId,
        IReadOnlyList<UrbanHazardZone> hazards)
    {
        var nodeMap = nodes.ToDictionary(n => n.Id, StringComparer.Ordinal);
        if (!nodeMap.TryGetValue(startNodeId, out var startNode) ||
            !nodeMap.TryGetValue(goalNodeId, out var goalNode))
        {
            return new UrbanRerouteResponse([], 0.0, 0.0, 0, []);
        }

        if (string.Equals(startNodeId, goalNodeId, StringComparison.Ordinal))
        {
            return new UrbanRerouteResponse([startNodeId], 0.0, 0.0, 0, []);
        }

        var adj = new Dictionary<string, List<(string To, UrbanRoadEdge Edge)>>(StringComparer.Ordinal);
        foreach (var e in edges)
        {
            if (!adj.TryGetValue(e.From, out var fromList))
            {
                fromList = [];
                adj[e.From] = fromList;
            }

            if (!adj.TryGetValue(e.To, out var toList))
            {
                toList = [];
                adj[e.To] = toList;
            }

            fromList.Add((e.To, e));
            toList.Add((e.From, e));
        }

        var hasFlood = hazards.Any(h => h.Kind == UrbanHazardKind.FloodZone);
        var path = hasFlood
            ? RunAStar(nodeMap, adj, startNode, goalNode, hazards, hardExcludeFloods: true)
            : null;
        path ??= RunAStar(nodeMap, adj, startNode, goalNode, hazards, hardExcludeFloods: false);

        if (path is null || path.Count == 0 || !string.Equals(path[0], startNodeId, StringComparison.Ordinal))
        {
            var directKm = Math.Round((DistanceXZ(startNode.X, startNode.Z, goalNode.X, goalNode.Z) * WorldScaleMetersPerUnit) / 1000.0, 2);
            return new UrbanRerouteResponse([startNodeId, goalNodeId], directKm, 99.0, 0, []);
        }

        var distKm = 0.0;
        var effKm = 0.0;
        var affectedSet = new HashSet<string>(StringComparer.Ordinal);
        var floodedCount = 0;

        for (var i = 1; i < path.Count; i++)
        {
            var prev = nodeMap[path[i - 1]];
            var curr = nodeMap[path[i]];
            var segKm = (DistanceXZ(prev.X, prev.Z, curr.X, curr.Z) * WorldScaleMetersPerUnit) / 1000.0;
            var (mult, aff) = EvaluateEdgeHazardPenalty(prev, curr, hazards);
            distKm += segKm;
            effKm += segKm * mult;
            foreach (var h in aff) affectedSet.Add(h);
            if (IsEdgeFlooded(prev, curr, hazards)) floodedCount++;
        }

        return new UrbanRerouteResponse(
            NodeIds: path,
            DistanceKm: Math.Round(distKm, 2),
            EffectiveCostKm: Math.Round(effKm, 2),
            FloodedEdgesTraversed: floodedCount,
            AffectedHazardIds: affectedSet.ToList());
    }

    private static List<string>? RunAStar(
        Dictionary<string, UrbanRoadNode> nodeMap,
        Dictionary<string, List<(string To, UrbanRoadEdge Edge)>> adj,
        UrbanRoadNode startNode,
        UrbanRoadNode goalNode,
        IReadOnlyList<UrbanHazardZone> hazards,
        bool hardExcludeFloods)
    {
        var gScore = new Dictionary<string, double>(StringComparer.Ordinal) { [startNode.Id] = 0.0 };
        var fScore = new Dictionary<string, double>(StringComparer.Ordinal)
        {
            [startNode.Id] = (DistanceXZ(startNode.X, startNode.Z, goalNode.X, goalNode.Z) * WorldScaleMetersPerUnit) / 1000.0,
        };
        var cameFrom = new Dictionary<string, string>(StringComparer.Ordinal);
        var openSet = new HashSet<string>(StringComparer.Ordinal) { startNode.Id };
        var closedSet = new HashSet<string>(StringComparer.Ordinal);

        while (openSet.Count > 0)
        {
            var current = string.Empty;
            var bestF = double.PositiveInfinity;
            foreach (var id in openSet)
            {
                var f = fScore.GetValueOrDefault(id, double.PositiveInfinity);
                if (f < bestF || (f == bestF && string.CompareOrdinal(id, current) < 0))
                {
                    bestF = f;
                    current = id;
                }
            }

            if (string.Equals(current, goalNode.Id, StringComparison.Ordinal))
            {
                var nodeIds = new List<string>();
                var cursor = goalNode.Id;
                nodeIds.Add(cursor);
                while (cameFrom.TryGetValue(cursor, out var parent))
                {
                    cursor = parent;
                    nodeIds.Add(cursor);
                }

                nodeIds.Reverse();
                return nodeIds;
            }

            openSet.Remove(current);
            closedSet.Add(current);

            var currNode = nodeMap[current];
            if (!adj.TryGetValue(current, out var neighbors)) continue;

            foreach (var (to, edge) in neighbors)
            {
                if (closedSet.Contains(to)) continue;
                var nextNode = nodeMap[to];
                if (hardExcludeFloods && IsEdgeFlooded(currNode, nextNode, hazards))
                {
                    continue;
                }

                var (mult, _) = EvaluateEdgeHazardPenalty(currNode, nextNode, hazards);
                var tentativeG = gScore[current] + edge.DistanceKm * mult;

                if (tentativeG < gScore.GetValueOrDefault(to, double.PositiveInfinity) - 1e-9)
                {
                    cameFrom[to] = current;
                    gScore[to] = tentativeG;
                    var h = (DistanceXZ(nextNode.X, nextNode.Z, goalNode.X, goalNode.Z) * WorldScaleMetersPerUnit) / 1000.0;
                    fScore[to] = tentativeG + h;
                    openSet.Add(to);
                }
            }
        }

        return null;
    }
}
