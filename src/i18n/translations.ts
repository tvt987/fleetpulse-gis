import type { LanguageCode } from '../engines/types';

export interface Translations {
  brandTitle: string;
  brandSubtitle: string;
  corridorTag: string;
  simLive: string;
  simPaused: string;
  activeFleet: string;
  totalDistance: string;
  coldChainHealth: string;
  co2Avoided: string;
  onTimeSla: string;
  nominal: string;
  breachCount: (n: number) => string;
  optimizeRoutes: string;
  optimizedActive: string;
  reOptimize: string;
  baselineActive: string;
  daylightMap: string;
  nightMap: string;
  exportCsv: string;
  exportJson: string;
  printManifest: string;
  playSim: string;
  pauseSim: string;
  // Left Panel
  fleetRoster: string;
  incidentDeck: string;
  injectCongestion: string;
  clearCongestion: string;
  injectFault: string;
  injectRush: string;
  rushInserted: string;
  resetShift: string;
  activeAlerts: string;
  noActiveAlerts: string;
  acknowledge: string;
  focusTruck: string;
  repairCompressor: string;
  allClasses: string;
  classFrozen: string;
  classChilled: string;
  classAmbient: string;
  weightLoad: string;
  volumeLoad: string;
  stopsProgress: string;
  statusEnRoute: string;
  statusServicing: string;
  statusDelayed: string;
  statusBreach: string;
  statusCompleted: string;
  doorOpenTag: string;
  // Map Controls
  layerGeofences: string;
  layerDiff: string;
  layerLabels: string;
  layerTraffic: string;
  resetView: string;
  zoomIn: string;
  zoomOut: string;
  legendDepot: string;
  legendOptimal: string;
  legendBaseline: string;
  legendTruck: string;
  legendDelay: string;
  legendBreach: string;
  collapsePanel: string;
  expandPanel: string;
  // Right Panel
  tabOptimizer: string;
  tabManifest: string;
  tabThermalLab: string;
  tabCarbonSla: string;
  cvrpTitle: string;
  cvrpSubtitle: string;
  beforeBaseline: string;
  afterOptimized: string;
  distanceSaved: string;
  fuelSaved: string;
  costSaved: string;
  carbonSaved: string;
  solverMetrics: string;
  computeTime: string;
  cwMerges: string;
  twoOptSwaps: string;
  viewBaseline: string;
  viewOptimized: string;
  fleetRouteBreakdown: string;
  vehicleCol: string;
  stopsCol: string;
  distCol: string;
  loadCol: string;
  // Vehicle Inspector & Thermal Chart
  vehicleTelemetry: string;
  selectVehicleHint: string;
  driverLabel: string;
  tempTelemetry: string;
  optimalBand: string;
  breachLimit: string;
  compressorFaultBanner: string;
  geofenceInside: string;
  geofenceCorridor: string;
  stopManifest: string;
  seqCol: string;
  windowLabel: string;
  etaLabel: string;
  etaNext: string;
  onTimeBadge: string;
  lateBadge: string;
  doneBadge: string;
  servicingBadge: string;
  rushBadge: string;
  // Carbon & SLA Ledger
  esgScorecard: string;
  coldChainCompliance: string;
  totalDieselBurn: string;
  carbonIntensity: string;
  annualizedSavings: string;
  annualizedNote: string;
  dispatchAuditLog: string;
  exportControls: string;
  csvDesc: string;
  jsonDesc: string;
  a4Desc: string;
  // A4 Modal & Print
  manifestModalTitle: string;
  printNow: string;
  closePreview: string;
  manifestDocId: string;
  manifestDepot: string;
  manifestDriverSign: string;
  manifestDispatcherSign: string;
  manifestSealCheck: string;
  // Mobile Tabs
  mobileMap: string;
  mobileFleet: string;
  mobileOptimizer: string;
  // v2.0 Add Stop on Map
  addStopOnMap: string;
  addStopHint: string;
  newStopPopoverTitle: string;
  stopLabelPlaceholder: string;
  cargoWeightKg: string;
  coldChainTier: string;
  confirmAddStop: string;
  cancelAction: string;
  // v2.0 Shift Playback Scrub Bar
  shiftPlayback: string;
  returnToLive: string;
  scrubbingActive: string;
  fuelBurned: string;
  stopsDelivered: string;
  // v2.0 Geofence Radius Editor & Live Event Log
  geofenceEditorTitle: string;
  geofenceRadius: string;
  vehiclesInside: string;
  geofenceLiveStream: string;
  noGeofenceEvents: string;
  eventEnter: string;
  eventExit: string;
  // v2.0 Manual Stop Reorder Override
  manualOverrideBadge: string;
  manualOverrideLabel: string;
  cvrpOptimalLabel: string;
  restoreOptimal: string;
  moveStopUp: string;
  moveStopDown: string;
}

export const TRANSLATIONS: Record<LanguageCode, Translations> = {
  en: {
    brandTitle: 'FleetPulse GIS',
    brandSubtitle: 'CVRP & Cold-Chain Control Room',
    corridorTag: 'HCMC · Binh Duong · Dong Nai',
    simLive: 'LIVE TELEMETRY',
    simPaused: 'PAUSED',
    activeFleet: 'Active Fleet',
    totalDistance: 'Route Distance',
    coldChainHealth: 'Cold-Chain IoT',
    co2Avoided: 'CO2e Avoided',
    onTimeSla: 'On-Time SLA',
    nominal: 'ALL NOMINAL',
    breachCount: (n) => `${n} BREACH`,
    optimizeRoutes: 'Optimize Fleet Routes',
    optimizedActive: 'CVRP Optimized',
    reOptimize: 'Re-Run CVRP',
    baselineActive: 'Baseline FIFO',
    daylightMap: 'Daylight',
    nightMap: 'Night Map',
    exportCsv: 'CSV Sheet',
    exportJson: 'ERP JSON',
    printManifest: 'Print A4',
    playSim: 'Resume Simulation',
    pauseSim: 'Pause Simulation',
    fleetRoster: 'Fleet Roster & IoT Watch',
    incidentDeck: 'Incident & Dispatch Injection',
    injectCongestion: 'Thu Thiem Congestion',
    clearCongestion: 'Clear Thu Thiem Jam',
    injectFault: 'Reefer Fault (-4°C)',
    injectRush: 'Urgent Rush Order',
    rushInserted: 'Rush Order Routed',
    resetShift: 'Reset Shift',
    activeAlerts: 'Cold-Chain & Corridor Alerts',
    noActiveAlerts: 'All sensors within cold-chain & SLA limits.',
    acknowledge: 'Ack',
    focusTruck: 'Focus',
    repairCompressor: 'Repair Reefer',
    allClasses: 'All',
    classFrozen: 'Frozen -18°C',
    classChilled: 'Chilled +4°C',
    classAmbient: 'Ambient',
    weightLoad: 'Weight',
    volumeLoad: 'Volume',
    stopsProgress: 'Stops',
    statusEnRoute: 'EN ROUTE',
    statusServicing: 'UNLOADING',
    statusDelayed: 'DELAYED',
    statusBreach: 'TEMP BREACH',
    statusCompleted: 'COMPLETE',
    doorOpenTag: 'DOOR OPEN',
    layerGeofences: 'Geofences',
    layerDiff: 'Before/After',
    layerLabels: 'Stop Labels',
    layerTraffic: 'Traffic',
    resetView: 'Reset View',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    legendDepot: 'Cold-Hub Depot',
    legendOptimal: 'CVRP Optimal',
    legendBaseline: 'FIFO Baseline',
    legendTruck: 'Active Vehicle',
    legendDelay: 'Traffic Delay',
    legendBreach: 'Cold Breach',
    collapsePanel: 'Collapse panel',
    expandPanel: 'Expand panel',
    tabOptimizer: 'CVRP',
    tabManifest: 'Manifest',
    tabThermalLab: 'Thermal',
    tabCarbonSla: 'EV & ESG',
    cvrpTitle: 'Clarke-Wright + 2-Opt Optimizer',
    cvrpSubtitle: 'Capacity (kg / m³), cold-chain class & delivery time windows',
    beforeBaseline: 'Before · Baseline FIFO',
    afterOptimized: 'After · CW + 2-Opt',
    distanceSaved: 'Distance Reduced',
    fuelSaved: 'Diesel Saved',
    costSaved: 'OpEx Saved',
    carbonSaved: 'CO2e Avoided',
    solverMetrics: 'Algorithm Telemetry',
    computeTime: 'Solve Time',
    cwMerges: 'CW Merges',
    twoOptSwaps: '2-Opt Swaps',
    viewBaseline: 'Baseline FIFO',
    viewOptimized: 'Optimized CVRP',
    fleetRouteBreakdown: 'Fleet Route Allocation',
    vehicleCol: 'Vehicle',
    stopsCol: 'Stops',
    distCol: 'Dist',
    loadCol: 'Load',
    vehicleTelemetry: 'Selected Vehicle Telemetry',
    selectVehicleHint: 'Click any truck on the map or roster to inspect thermal logs & manifest.',
    driverLabel: 'Driver',
    tempTelemetry: 'Cold-Chain Thermal Curve',
    optimalBand: 'Optimal Band',
    breachLimit: 'Critical Limit',
    compressorFaultBanner: 'Compressor Offline — Rapid thermal drift toward ambient',
    geofenceInside: 'Inside Geofence',
    geofenceCorridor: 'Open Highway Corridor',
    stopManifest: 'Ordered Stop Manifest',
    seqCol: 'Seq',
    windowLabel: 'Window',
    etaLabel: 'ETA',
    etaNext: 'Next ETA',
    onTimeBadge: 'ON TIME',
    lateBadge: 'LATE',
    doneBadge: 'DELIVERED',
    servicingBadge: 'SERVICING',
    rushBadge: 'RUSH SLA',
    esgScorecard: 'SLA & Carbon ESG Ledger',
    coldChainCompliance: 'Cold-Chain Integrity',
    totalDieselBurn: 'Shift Fuel Burn',
    carbonIntensity: 'Carbon Intensity',
    annualizedSavings: 'Annualized Fleet ROI (260 Shifts/Yr)',
    annualizedNote: 'Projected from current Clarke-Wright + 2-Opt corridor optimization.',
    dispatchAuditLog: 'Live Dispatch Audit Trail',
    exportControls: 'Manifest & ERP Exports',
    csvDesc: 'UTF-8 BOM · Formula-Safe Route Sheet',
    jsonDesc: 'Structured TMS / ERP Payload',
    a4Desc: 'Printable A4 Driver Dispatch Sheets',
    manifestModalTitle: 'A4 Driver Dispatch Manifest Preview',
    printNow: 'Print / Save PDF',
    closePreview: 'Close',
    manifestDocId: 'Document ID',
    manifestDepot: 'Dispatch Hub',
    manifestDriverSign: 'Driver Signature & Cold Seal Check',
    manifestDispatcherSign: 'Control Room Dispatcher Approval',
    manifestSealCheck: 'Pre-Departure Temp Verified',
    mobileMap: 'Live Map',
    mobileFleet: 'Fleet & IoT',
    mobileOptimizer: 'Optimizer',
    addStopOnMap: 'Add Stop on Map',
    addStopHint: 'Click anywhere on corridor map to drop stop',
    newStopPopoverTitle: 'New Delivery Stop',
    stopLabelPlaceholder: 'Customer or warehouse name',
    cargoWeightKg: 'Cargo Weight (kg)',
    coldChainTier: 'Cold-Chain Tier',
    confirmAddStop: 'Drop & Re-Optimize',
    cancelAction: 'Cancel',
    shiftPlayback: 'Shift Playback',
    returnToLive: 'Live Telemetry',
    scrubbingActive: 'REPLAY',
    fuelBurned: 'Fuel',
    stopsDelivered: 'Stops',
    geofenceEditorTitle: 'Geofence Radius Editor',
    geofenceRadius: 'Perimeter Radius',
    vehiclesInside: 'Trucks Inside',
    geofenceLiveStream: 'Live Entry / Exit Log',
    noGeofenceEvents: 'Adjust radius or advance telemetry to stream events.',
    eventEnter: 'ENTER',
    eventExit: 'EXIT',
    manualOverrideBadge: 'MANUAL OVERRIDE',
    manualOverrideLabel: 'Dispatcher Override',
    cvrpOptimalLabel: 'CVRP Optimal',
    restoreOptimal: 'Restore Optimal',
    moveStopUp: 'Move stop earlier',
    moveStopDown: 'Move stop later',
  },
  vi: {
    brandTitle: 'FleetPulse GIS',
    brandSubtitle: 'Điều Phối CVRP & Chuỗi Lạnh IoT',
    corridorTag: 'TP.HCM · Bình Dương · Đồng Nai',
    simLive: 'ĐANG GIÁM SÁT',
    simPaused: 'TẠM DỪNG',
    activeFleet: 'Đội Xe Hoạt Động',
    totalDistance: 'Tổng Quãng Đường',
    coldChainHealth: 'Chuỗi Lạnh IoT',
    co2Avoided: 'CO2e Tiết Giảm',
    onTimeSla: 'Đúng Giờ SLA',
    nominal: 'ỔN ĐỊNH',
    breachCount: (n) => `${n} CẢNH BÁO`,
    optimizeRoutes: 'Tối Ưu Tuyến Đội Xe',
    optimizedActive: 'Đã Tối Ưu CVRP',
    reOptimize: 'Chạy Lại CVRP',
    baselineActive: 'Tuyến FIFO Gốc',
    daylightMap: 'Bản Đồ Sáng',
    nightMap: 'Bản Đồ Đêm',
    exportCsv: 'Xuất CSV',
    exportJson: 'Xuất JSON',
    printManifest: 'In Phiếu A4',
    playSim: 'Tiếp Tục Mô Phỏng',
    pauseSim: 'Tạm Dừng Mô Phỏng',
    fleetRoster: 'Danh Sách Xe & Cảm Biến Lạnh',
    incidentDeck: 'Giả Lập Sự Cố & Điều Phối Động',
    injectCongestion: 'Kẹt Xe Hầm Thủ Thiêm',
    clearCongestion: 'Xóa Kẹt Hầm Thủ Thiêm',
    injectFault: 'Lỗi Máy Lạnh (-4°C)',
    injectRush: 'Chèn Đơn Hỏa Tốc',
    rushInserted: 'Đã Chèn Đơn Hỏa Tốc',
    resetShift: 'Đặt Lại Ca',
    activeAlerts: 'Cảnh Báo Chuỗi Lạnh & Tuyến',
    noActiveAlerts: 'Toàn bộ cảm biến nhiệt độ & SLA trong ngưỡng chuẩn.',
    acknowledge: 'Xác nhận',
    focusTruck: 'Theo dõi',
    repairCompressor: 'Sửa Máy Lạnh',
    allClasses: 'Tất cả',
    classFrozen: 'Đông -18°C',
    classChilled: 'Mát +4°C',
    classAmbient: 'Thường',
    weightLoad: 'Tải trọng',
    volumeLoad: 'Thể tích',
    stopsProgress: 'Điểm giao',
    statusEnRoute: 'ĐANG CHẠY',
    statusServicing: 'ĐANG DỠ HÀNG',
    statusDelayed: 'KẸT XE',
    statusBreach: 'QUÁ NHIỆT',
    statusCompleted: 'HOÀN TẤT',
    doorOpenTag: 'MỞ CỬA THÙNG',
    layerGeofences: 'Vùng Geofence',
    layerDiff: 'So Sánh Tuyến',
    layerLabels: 'Nhãn Điểm',
    layerTraffic: 'Giao Thông',
    resetView: 'Mặc Định',
    zoomIn: 'Phóng To',
    zoomOut: 'Thu Nhỏ',
    legendDepot: 'Kho Lạnh Sóng Thần',
    legendOptimal: 'Tuyến Tối Ưu CVRP',
    legendBaseline: 'Tuyến FIFO Gốc',
    legendTruck: 'Xe Đang Chạy',
    legendDelay: 'Vùng Kẹt Xe',
    legendBreach: 'Vượt Ngưỡng Lạnh',
    collapsePanel: 'Thu gọn bảng',
    expandPanel: 'Mở rộng bảng',
    tabOptimizer: 'CVRP',
    tabManifest: 'Lộ Trình',
    tabThermalLab: 'Chuỗi Lạnh',
    tabCarbonSla: 'EV & ESG',
    cvrpTitle: 'Bộ Giải Clarke-Wright + 2-Opt',
    cvrpSubtitle: 'Ràng buộc tải trọng (kg/m³), khoang lạnh & khung giờ giao',
    beforeBaseline: 'Trước · FIFO Gốc',
    afterOptimized: 'Sau · CW + 2-Opt',
    distanceSaved: 'Giảm Quãng Đường',
    fuelSaved: 'Tiết Kiệm Dầu',
    costSaved: 'Tiết Kiệm Chi Phí',
    carbonSaved: 'Giảm Phát Thải CO2e',
    solverMetrics: 'Thông Số Thuật Toán',
    computeTime: 'Thời Gian Giải',
    cwMerges: 'Gộp Nhánh CW',
    twoOptSwaps: 'Hoán Đổi 2-Opt',
    viewBaseline: 'Tuyến FIFO Gốc',
    viewOptimized: 'Tuyến Tối Ưu CVRP',
    fleetRouteBreakdown: 'Phân Bổ Tuyến Đội Xe',
    vehicleCol: 'Xe',
    stopsCol: 'Điểm',
    distCol: 'Cự Ly',
    loadCol: 'Tải',
    vehicleTelemetry: 'Giám Sát Chi Tiết Phương Tiện',
    selectVehicleHint: 'Chọn một xe trên bản đồ hoặc danh sách để xem biểu đồ nhiệt và lộ trình.',
    driverLabel: 'Tài xế',
    tempTelemetry: 'Biểu Đồ Nhiệt Độ Chuỗi Lạnh',
    optimalBand: 'Vùng Chuẩn',
    breachLimit: 'Ngưỡng Nguy Hiểm',
    compressorFaultBanner: 'Mất Nguồn Máy Nén — Nhiệt độ khoang lạnh đang tăng nhanh',
    geofenceInside: 'Trong Vùng Geofence',
    geofenceCorridor: 'Hành Lang Cao Tốc Mở',
    stopManifest: 'Danh Sách Điểm Giao Theo Thứ Tự',
    seqCol: 'STT',
    windowLabel: 'Khung giờ',
    etaLabel: 'Dự kiến',
    etaNext: 'ETA Kế Tiếp',
    onTimeBadge: 'ĐÚNG GIỜ',
    lateBadge: 'TRỄ HẸN',
    doneBadge: 'ĐÃ GIAO',
    servicingBadge: 'ĐANG DỠ',
    rushBadge: 'HỎA TỐC',
    esgScorecard: 'Sổ Theo Dõi SLA & Carbon ESG',
    coldChainCompliance: 'Tuân Thủ Chuỗi Lạnh',
    totalDieselBurn: 'Nhiên Liệu Ca Chạy',
    carbonIntensity: 'Cường Độ Carbon',
    annualizedSavings: 'Dự Phóng Tiết Kiệm Năm (260 Ca/Năm)',
    annualizedNote: 'Tính toán từ mức tối ưu thực tế Clarke-Wright + 2-Opt hiện tại.',
    dispatchAuditLog: 'Nhật Ký Điều Phối Thời Gian Thực',
    exportControls: 'Xuất Dữ Liệu & Phiếu Giao Hàng',
    csvDesc: 'UTF-8 BOM · Chống Công Thức Độc Hại',
    jsonDesc: 'Cấu Trúc Tích Hợp ERP / TMS',
    a4Desc: 'Phiếu Điều Phối Tài Xế Chuẩn Khổ A4',
    manifestModalTitle: 'Xem Trước Phiếu Điều Phối Khổ A4',
    printNow: 'In / Lưu PDF',
    closePreview: 'Đóng',
    manifestDocId: 'Mã Chứng Từ',
    manifestDepot: 'Kho Xuất Phát',
    manifestDriverSign: 'Tài Xế Ký Nhận & Kiểm Tra Niêm Phong Lạnh',
    manifestDispatcherSign: 'Điều Phối Viên Phê Duyệt',
    manifestSealCheck: 'Đã Kiểm Tra Nhiệt Độ Xuất Kho',
    mobileMap: 'Bản Đồ',
    mobileFleet: 'Đội Xe',
    mobileOptimizer: 'Tối Ưu',
    addStopOnMap: 'Thêm Điểm Trên Bản Đồ',
    addStopHint: 'Nhấn bất kỳ vị trí nào trên bản đồ để thả điểm giao',
    newStopPopoverTitle: 'Thêm Điểm Giao Hàng Mới',
    stopLabelPlaceholder: 'Tên khách hàng hoặc kho nhận',
    cargoWeightKg: 'Khối Lượng Hàng (kg)',
    coldChainTier: 'Phân Loại Chuỗi Lạnh',
    confirmAddStop: 'Thả Điểm & Tối Ưu CVRP',
    cancelAction: 'Hủy',
    shiftPlayback: 'Tua Ca Giao Hàng',
    returnToLive: 'Về Trực Tiếp',
    scrubbingActive: 'XEM LẠI',
    fuelBurned: 'Nhiên Liệu',
    stopsDelivered: 'Đã Giao',
    geofenceEditorTitle: 'Chỉnh Bán Kính Geofence',
    geofenceRadius: 'Bán Kính Vùng',
    vehiclesInside: 'Xe Trong Vùng',
    geofenceLiveStream: 'Nhật Ký Ra / Vào Vùng',
    noGeofenceEvents: 'Điều chỉnh bán kính hoặc chạy mô phỏng để xem sự kiện.',
    eventEnter: 'VÀO VÙNG',
    eventExit: 'RA VÙNG',
    manualOverrideBadge: 'CHỈNH THỦ CÔNG',
    manualOverrideLabel: 'Tuyến Chỉnh Tay',
    cvrpOptimalLabel: 'CVRP Tối Ưu',
    restoreOptimal: 'Khôi Phục Tối Ưu',
    moveStopUp: 'Đưa điểm lên trước',
    moveStopDown: 'Đưa điểm xuống sau',
  },
};
