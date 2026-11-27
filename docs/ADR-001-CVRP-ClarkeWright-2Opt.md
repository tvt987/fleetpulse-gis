# ADR-001: Compartment-Partitioned Clarke-Wright Savings + 2-Opt CVRP Solver

- **Status:** Accepted
- **Date:** 2026-11-28
- **Author:** Truong Van Tinh (Principal Solution Architect)
- **Scope:** `src/engines/vrpSolverEngine.ts` (Browser Edge) & `backend/src/FleetPulse.Domain/Services/CvrpSolver.cs` (.NET 10 API)

## 1. Context

Cold-chain logistics operators running daily multi-stop distribution out of Song Than Cold-Hub (Binh Duong) into Ho Chi Minh City and Dong Nai must continuously route heterogeneous refrigerated trucks under strict operational constraints:

1. **Multi-dimensional capacity limits:** Both payload weight (`kg`) and cargo box volume (`m³`) must never exceed vehicle limits.
2. **Hard cold-chain class segregation:** Frozen (`-18°C`), Chilled (`+4°C`), and Ambient (`+26°C`) orders cannot be co-mingled on single-compartment vehicles.
3. **Delivery time windows & SLA compliance:** Pharmacies, ports (Cat Lai), and wholesale markets impose tight morning receiving windows.
4. **Sub-millisecond interactive re-optimization:** Dispatchers drop ad-hoc stops directly on the live map, inject urgent rush orders, or override individual stop sequences and expect immediate `< 5 ms` visual route recalculation with transparent `Before vs After` km/fuel/CO2e deltas.

## 2. Decision

We adopt a **4-stage deterministic heuristic pipeline** implemented with exact mathematical parity in both TypeScript (zero-latency interactive client) and C# / .NET 10 (authoritative API service):

1. **Cold-Chain Compartment Partitioning:** Split stops and fleet vehicles cleanly into `Frozen`, `Chilled`, and `Ambient` sub-problems, eliminating infeasible cross-compartment edges upfront.
2. **Clarke-Wright Parallel Savings Construction ($O(N^2 \log N)$):**
   - Compute pairwise road-tortuosity-adjusted savings:
     $$S(i, j) = d(\text{depot}, i) + d(\text{depot}, j) - d(i, j)$$
   - Sort pairs descending with deterministic lexicographic tie-breaking (`stopAId`, `stopBId`) so repeated runs produce byte-identical route assignments.
   - Merge exterior route endpoints whenever combined weight/volume fits available class vehicles (`CanAssignRoutesToVehicles` tightest-fit bin-packing check) and time-window orientation remains viable.
3. **Inter-Route Or-1 Relocate Refinement:** Evaluate moving individual stops between compatible trucks whenever the net loop distance strictly decreases without breaching capacity.
4. **Intra-Route 2-Opt Local Search:** Reverse route sub-segments `[i..j]` until local optimality, eliminating geometric figure-8 crossings while guarding against time-window lateness regression, followed by full-loop orientation reversal check for earliest-window alignment.

Additionally, **Dispatcher Manual Stop Overrides** preserve an immutable `cvrpOptimalSnapshot`, letting dispatchers move stops Up/Down in the manifest while seeing the exact km penalty (`Manual Override km vs CVRP Optimal km`) and restoring the optimal plan in one click.

## 3. Alternatives Considered

| Option | Solve Latency (24–100 stops) | Solution Quality vs Global Opt | Browser + .NET 10 Parity | Verdict |
| :--- | :--- | :--- | :--- | :--- |
| **Exact MILP / CP-SAT (OR-Tools)** | 800 ms – 15,000 ms (non-deterministic timeouts) | 100% (optimal) | Native C++ bindings only; heavy container footprint | Rejected for real-time interactive dispatch |
| **Genetic / Memetic Metaheuristic** | 120 ms – 1,500 ms | 96–99% | Stochastic unless seeded; difficult to audit | Rejected due to non-determinism & latency |
| **Nearest Neighbor Greedy** | `< 0.2 ms` | 72–80% (leaves severe tail crossings) | Easy | Rejected due to poor distance savings |
| **Clarke-Wright + Or-1 Relocate + 2-Opt** | **`0.2 ms – 1.8 ms`** | **94–98% (~28–35% better than FIFO)** | **100% deterministic parity in TS & C#** | **Accepted** |

## 4. Consequences & Mitigations

- **Positive:**
  - Achieves **> 25% total distance reduction** vs ERP FIFO dispatch across the 24-stop Southern Vietnam benchmark in `< 1 ms` locally and `< 2 ms` over HTTP in `.NET 10`.
  - Zero native solver binary dependencies in Docker images, keeping the `.NET 10` runtime container lean and portable across `linux/amd64` and `linux/arm64`.
  - Complete auditability: every savings merge (`savingsMerges`) and uncrossing swap (`twoOptSwaps`) is exposed in API responses and UI telemetry.
- **Trade-offs & Mitigations:**
  - Road distance currently uses Haversine great-circle distance multiplied by a calibrated regional tortuosity factor (`1.28x` for HCMC/Binh Duong/Dong Nai). For enterprise deployments requiring turn-by-turn matrix fidelity, the `GeoMathCalculator.RoadDistanceKm` abstraction is cleanly swappable with a precomputed OSRM / Valhalla distance-duration matrix cached in Redis.
  - For fleet sizes exceeding 500 stops per compartment, the `.NET 10` API can offload batch overnight planning to an asynchronous worker running Guided Local Search while keeping Clarke-Wright + 2-Opt on the hot path for intraday click-to-add and rush-order splicing.
