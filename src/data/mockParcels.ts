// Mock data constants based on the 20 parcels in the system
// Used for fallback data in Dashboard, Alerts, Recommendations, Harvest Planning, and Reports

// The 20 parcel codes from the database
export const PARCEL_CODES = [
  'PRC000003', 'PRC000010', 'PRC000023', 'PRC000024', 'PRC000025',
  'PRC000026', 'PRC000057', 'PRC000060', 'PRC000070', 'PRC000078',
  'PRC000099', 'PRC000100', 'PRC000101', 'PRC000108', 'PRC000118',
  'PRC000119', 'PRC000131', 'PRC000137', 'PRC000141', 'PRC000146',
];

// Stats for 20 parcels (approximate values based on typical sugarcane data)
export const STATS = {
  totalParcels: 20,
  totalFarmers: 10,
  totalAreaHa: 16.5,
  activeParcels: 16,
  harvestingParcels: 4,
  predictedYieldTonnes: 1350,
  avgYieldPerHa: 82,
  healthyParcels: 12,
  atRiskParcels: 5,
  criticalParcels: 3,
};

// Alert counts for 20 parcels
export const ALERT_COUNTS = {
  total: 8,
  critical: 2,
  warning: 4,
  info: 2,
  resolved: 3,
};

// Harvest data for 20 parcels
export const HARVEST_DATA = {
  farmersReady: 4,
  harvestableAreaHa: 4.2,
  predictedYieldTonnes: 340,
  transportUnits: 8,
};
