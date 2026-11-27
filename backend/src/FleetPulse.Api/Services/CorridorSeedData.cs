using FleetPulse.Domain.Models;

namespace FleetPulse.Api.Services;

public static class CorridorSeedData
{
    public static DepotNode SongThanDepot { get; } = new(
        Id: "DEPOT-ST-01",
        Code: "ST-COLD-HUB",
        Name: "Song Than Cold-Hub Consolidation Depot",
        Position: new LatLng(10.8935, 106.7475));

    public static IReadOnlyList<VehicleSpec> FleetVehicles { get; } =
    [
        new("VEH-F01", "51C-804.12", "Nguyen Minh Tuan", ColdChainClass.Frozen, 3800, 17.5, 46, 24.5, -18.5),
        new("VEH-F02", "61C-419.88", "Tran Quoc Bao", ColdChainClass.Frozen, 3700, 17.0, 48, 23.5, -18.5),
        new("VEH-F03", "51D-295.64", "Le Hoang Nam", ColdChainClass.Frozen, 3600, 16.5, 49, 22.0, -18.5),
        new("VEH-C01", "51C-712.35", "Pham Van Khai", ColdChainClass.Chilled, 3800, 17.0, 50, 19.5, 3.5),
        new("VEH-C02", "60C-538.91", "Vo Thanh Dat", ColdChainClass.Chilled, 3600, 16.0, 50, 18.8, 3.5),
        new("VEH-A01", "51C-903.47", "Dang Huu Phuoc", ColdChainClass.Ambient, 5200, 26.0, 52, 17.5, 26.0),
        new("VEH-A02", "61C-662.19", "Bui Duc Thinh", ColdChainClass.Ambient, 4800, 24.0, 52, 17.2, 26.0),
    ];

    public static IReadOnlyList<GeofenceZone> CorridorGeofences { get; } =
    [
        new(
            Id: "GF-DEPOT",
            Code: "GF-DEPOT",
            Name: "Song Than Cold-Hub Depot Perimeter",
            Kind: "DEPOT",
            GeometryType: GeofenceGeometryType.Circle,
            Center: SongThanDepot.Position,
            RadiusKm: 1.5,
            Vertices: null),
        new(
            Id: "GF-CATLAI",
            Code: "GF-CATLAI",
            Name: "Cat Lai Port Customs Gate",
            Kind: "PORT",
            GeometryType: GeofenceGeometryType.Circle,
            Center: new LatLng(10.7595, 106.7965),
            RadiusKm: 2.1,
            Vertices: null),
        new(
            Id: "GF-CBD",
            Code: "GF-CBD",
            Name: "District 1 Truck Window Restriction",
            Kind: "RESTRICTED",
            GeometryType: GeofenceGeometryType.Polygon,
            Center: new LatLng(10.7759, 106.6968),
            RadiusKm: 1.8,
            Vertices:
            [
                new LatLng(10.7905, 106.6855),
                new LatLng(10.7885, 106.7095),
                new LatLng(10.7615, 106.7082),
                new LatLng(10.7632, 106.6838),
            ]),
        new(
            Id: "GF-AMATA",
            Code: "GF-AMATA",
            Name: "Bien Hoa / Amata Industrial Cold Park",
            Kind: "INDUSTRIAL",
            GeometryType: GeofenceGeometryType.Circle,
            Center: new LatLng(10.9415, 106.8685),
            RadiusKm: 2.5,
            Vertices: null),
    ];

    public static IReadOnlyList<DeliveryStop> CorridorStops { get; } =
    [
        new("STOP-01", "FRZ-101", "Cat Lai Cold Terminal Gate B", "Thu Duc / Cat Lai", new(10.7615, 106.7918), ColdChainClass.Frozen, 980, 4.4, 495, 760, 12),
        new("STOP-02", "FRZ-102", "Binh Chanh Frozen Meat Hub", "Binh Chanh", new(10.7285, 106.6125), ColdChainClass.Frozen, 1120, 5.1, 500, 780, 14),
        new("STOP-03", "FRZ-103", "Amata Bien Hoa Cold Storage", "Bien Hoa, Dong Nai", new(10.9462, 106.8745), ColdChainClass.Frozen, 1050, 4.8, 490, 770, 13),
        new("STOP-04", "FRZ-104", "Phu My Hung Gourmet Market", "District 7", new(10.7292, 106.7184), ColdChainClass.Frozen, 860, 3.9, 510, 790, 10),
        new("STOP-05", "FRZ-105", "Long Binh ICD Reefer Yard", "Bien Hoa, Dong Nai", new(10.9225, 106.8895), ColdChainClass.Frozen, 1180, 5.2, 500, 800, 15),
        new("STOP-06", "FRZ-106", "Binh Tan Seafood Wholesale", "Binh Tan", new(10.7584, 106.6052), ColdChainClass.Frozen, 940, 4.2, 495, 785, 12),
        new("STOP-07", "FRZ-107", "Thu Thiem Metro Cold Depot", "Thu Duc / Thu Thiem", new(10.7795, 106.7315), ColdChainClass.Frozen, 890, 4.0, 505, 775, 11),
        new("STOP-08", "FRZ-108", "VSIP I Cold Distribution Hub", "Thuan An, Binh Duong", new(10.9375, 106.7165), ColdChainClass.Frozen, 920, 4.1, 490, 750, 11),
        new("STOP-09", "FRZ-109", "An Phu Superstore Cold Dock", "Thu Duc / An Phu", new(10.7995, 106.7525), ColdChainClass.Frozen, 780, 3.5, 510, 790, 10),
        new("STOP-10", "FRZ-110", "Tan Son Nhat Air Cargo Cold", "Tan Binh", new(10.8142, 106.6638), ColdChainClass.Frozen, 820, 3.6, 495, 780, 12),
        new("STOP-11", "CHL-201", "District 1 Ben Thanh Fresh Hub", "District 1 CBD", new(10.7728, 106.6982), ColdChainClass.Chilled, 740, 3.4, 495, 740, 10),
        new("STOP-12", "CHL-202", "Bien Hoa Central Hospital Pharma", "Bien Hoa, Dong Nai", new(10.9545, 106.8355), ColdChainClass.Chilled, 680, 3.1, 490, 745, 12),
        new("STOP-13", "CHL-203", "Cho Lon Fresh Produce Center", "District 5", new(10.7524, 106.6558), ColdChainClass.Chilled, 820, 3.7, 505, 775, 11),
        new("STOP-14", "CHL-204", "Thu Duc Hi-Tech Bio Lab", "Thu Duc SHTP", new(10.8482, 106.8065), ColdChainClass.Chilled, 610, 2.8, 500, 765, 10),
        new("STOP-15", "CHL-205", "District 7 Crescent Retail Mart", "District 7", new(10.7282, 106.7228), ColdChainClass.Chilled, 790, 3.6, 515, 790, 10),
        new("STOP-16", "CHL-206", "Di An Fresh Food Fulfilment", "Di An, Binh Duong", new(10.9095, 106.7852), ColdChainClass.Chilled, 720, 3.2, 495, 755, 9),
        new("STOP-17", "CHL-207", "Phu Nhuan Medical Clinic Chain", "Phu Nhuan", new(10.7985, 106.6805), ColdChainClass.Chilled, 540, 2.5, 500, 760, 9),
        new("STOP-18", "AMB-301", "Cat Lai Container Freight Station", "Thu Duc / Cat Lai", new(10.7555, 106.8012), ColdChainClass.Ambient, 1380, 6.4, 495, 780, 14),
        new("STOP-19", "AMB-302", "Tan Binh Industrial Distribution", "Tan Binh", new(10.8195, 106.6288), ColdChainClass.Ambient, 1240, 5.8, 505, 785, 12),
        new("STOP-20", "AMB-303", "Bien Hoa II Industrial Warehouse", "Bien Hoa, Dong Nai", new(10.9278, 106.8548), ColdChainClass.Ambient, 1420, 6.8, 490, 775, 14),
        new("STOP-21", "AMB-304", "District 4 Saigon Port Depot", "District 4", new(10.7592, 106.7115), ColdChainClass.Ambient, 1160, 5.4, 505, 790, 12),
        new("STOP-22", "AMB-305", "VSIP I Electronics Assembly", "Thuan An, Binh Duong", new(10.9522, 106.7128), ColdChainClass.Ambient, 1080, 4.9, 490, 760, 11),
        new("STOP-23", "AMB-306", "Binh Chanh E-Commerce Sortation", "Binh Chanh", new(10.7335, 106.6382), ColdChainClass.Ambient, 1290, 6.1, 510, 800, 13),
        new("STOP-24", "AMB-307", "Phu Huu Port Logistics Yard", "Thu Duc / Phu Huu", new(10.7858, 106.8265), ColdChainClass.Ambient, 1190, 5.6, 500, 785, 12),
    ];
}
