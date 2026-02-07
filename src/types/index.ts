// User & Authentication Types
export type UserRole = 'FARMER' | 'ADMIN' | 'AGRONOMIST' | 'MANAGER';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  organizationId?: string;
  organizationName?: string;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  tokens: AuthTokens;
}

// Farmer Types
export interface Farmer {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nationalId: string;
  zone: string;
  county: string;
  subCounty: string;
  ward: string;
  village: string;
  bankName?: string;
  bankAccount?: string;
  status: 'ACTIVE' | 'PENDING' | 'FLAGGED' | 'INACTIVE';
  fieldsCount: number;
  totalArea: number;
  healthScore: number;
  yieldEstimate: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  contractStatus: 'ACTIVE' | 'PENDING' | 'EXPIRED';
  createdAt: string;
  updatedAt: string;
}

// Parcel Types
export interface Parcel {
  id: string;
  code: string;
  name: string;
  farmerId: string;
  farmerName: string;
  area: number;
  county: string;
  subCounty: string;
  variety: string;
  plantingDate: string;
  expectedHarvest: string;
  healthScore: number;
  status: 'ACTIVE' | 'DORMANT' | 'HARVESTED';
  contractStatus: 'UNDER_CONTRACT' | 'NOT_CONTRACTED';
  geometry?: {
    type: string;
    coordinates: number[] | number[][] | number[][][];
  };
  createdAt: string;
  updatedAt: string;
}

// Vegetation Index Types (from EO Processor)
export interface VegetationIndices {
  id: string;
  parcelId: string;
  analysisDate: string;
  ndviMean: number | null;
  ndviMin: number | null;
  ndviMax: number | null;
  ndviMedian: number | null;
  eviMean: number | null;
  saviMean: number | null;
  msaviMean: number | null;
  gndviMean: number | null;
  ndmiMean: number | null;
  ndwiMean: number | null;
  bsiMean: number | null;
  cgiMean: number | null;
  ndreMean: number | null;
  laiValue: number | null;
  lstValue: number | null;
  precipitationMm: number | null;
  windSpeed: number | null;
  humidityPercent: number | null;
  imageCount: number | null;
  cloudCoverPercent: number | null;
  dataSource: string | null;
  satellite: string | null;
  createdAt: string;
}

// Alert Types
export type AlertSeverity = 'CRITICAL' | 'WARNING' | 'INFO';
export type AlertStatus = 'ACTIVE' | 'RESOLVED' | 'ACKNOWLEDGED';
export type AlertCategory = 'PEST' | 'DISEASE' | 'WATER_STRESS' | 'NUTRIENT' | 'WEATHER' | 'HARVEST';

export interface Alert {
  id: string;
  title: string;
  description: string;
  severity: AlertSeverity;
  status: AlertStatus;
  category: AlertCategory;
  parcelId?: string;
  parcelName?: string;
  farmerId?: string;
  farmerName?: string;
  diagnosis?: string;
  prescription?: string;
  economicImpact?: string;
  createdAt: string;
  resolvedAt?: string;
}

// Map Types
export interface MapConfig {
  id: string;
  name: string;
  description?: string;
  isPublic: boolean;
  basemapId: string;
  center: [number, number];
  zoom: number;
  createdAt: string;
  updatedAt: string;
}

export interface MapLayer {
  id: string;
  name: string;
  type: 'VECTOR' | 'RASTER' | 'WMS' | 'WFS';
  visible: boolean;
  opacity: number;
  source: string;
  style?: Record<string, unknown>;
}

export interface Basemap {
  id: string;
  name: string;
  type: 'OSM' | 'SATELLITE' | 'TERRAIN' | 'HYBRID';
  url: string;
  thumbnail?: string;
}

// Prediction Types
export interface YieldPrediction {
  parcelId: string;
  parcelName: string;
  predictedYield: number;
  yieldUnit: string;
  confidence: number;
  predictionDate: string;
  harvestWindow: {
    start: string;
    end: string;
  };
}

export interface Anomaly {
  id: string;
  type: string;
  severity: AlertSeverity;
  parcelId: string;
  detectedAt: string;
  location: {
    lat: number;
    lng: number;
  };
  area: number;
  description: string;
}

export interface Recommendation {
  id: string;
  category: 'IRRIGATION' | 'FERTILIZER' | 'PEST_MANAGEMENT' | 'HARVESTING';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  affectedParcels: string[];
  expectedBenefit: string;
  scientificBasis?: string;
  steps?: string[];
  costBenefit?: {
    cost: number;
    benefit: number;
  };
  createdAt: string;
}

// Dashboard KPI Types
export interface InstitutionKPIs {
  contractedFarmers: number;
  contractedFarmersChange: number;
  totalHectarage: number;
  hectarageChange: number;
  predictedYield: number;
  yieldUnit: string;
  yieldChange: number;
  atRiskContracts: number;
  atRiskChange: number;
  harvestReady: number;
  harvestReadyChange: number;
}

export interface FarmerKPIs {
  totalArea: number;
  areaUnit: string;
  predictedYield: number;
  yieldUnit: string;
  activeAlerts: number;
  estimatedRevenue: number;
  currency: string;
}

// Report Types
export interface Report {
  id: string;
  name: string;
  type: 'SEASON_SUMMARY' | 'INPUT_USAGE' | 'ROI_ANALYSIS' | 'CUSTOM';
  description: string;
  generatedAt: string;
  downloadUrl?: string;
  status: 'READY' | 'GENERATING' | 'FAILED';
}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// API Response wrapper from backend
export interface ApiResponseWrapper<T> {
  status: {
    code: number;
    message: string;
    description: string;
  };
  data: T;
}

// API Paginated response from backend
export interface ApiPageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

// Create/Update Request Types
export interface CreateFarmerRequest {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  nationalId: string;
  zone: string;
  county: string;
  subCounty: string;
  ward: string;
  village: string;
  bankName?: string;
  bankAccount?: string;
}

export interface UpdateFarmerRequest extends Partial<CreateFarmerRequest> {
  status?: 'ACTIVE' | 'PENDING' | 'FLAGGED' | 'INACTIVE';
}

export interface CreateParcelRequest {
  name: string;
  farmerId: string;
  area: number;
  county: string;
  subCounty: string;
  variety: string;
  plantingDate: string;
  geometry?: {
    type: string;
    coordinates: number[][][];
  };
}

export interface UpdateParcelRequest extends Partial<CreateParcelRequest> {
  status?: 'ACTIVE' | 'DORMANT' | 'HARVESTED';
}

// Map types extended
export interface CreateMapRequest {
  name: string;
  description?: string;
  isPublic?: boolean;
  basemapId?: string;
  center?: [number, number];
  zoom?: number;
}

export interface UpdateMapRequest extends Partial<CreateMapRequest> {}

// Farm Input Types
export interface FarmInput {
  id: string;
  parcelId: string;
  parcelName: string;
  type: 'FERTILIZER' | 'PESTICIDE' | 'IRRIGATION' | 'OTHER';
  name: string;
  quantity: number;
  unit: string;
  applicationDate: string;
  cost?: number;
  notes?: string;
  createdAt: string;
}

export interface CreateFarmInputRequest {
  parcelId: string;
  type: 'FERTILIZER' | 'PESTICIDE' | 'IRRIGATION' | 'OTHER';
  name: string;
  quantity: number;
  unit: string;
  applicationDate: string;
  cost?: number;
  notes?: string;
}

// Dashboard Stats
export interface DashboardStats {
  totalFarmers: number;
  totalParcels: number;
  totalHectarage: number;
  activeAlerts: number;
  atRiskContracts: number;
  harvestReady: number;
  predictedYield: number;
  farmerChange?: number;
  hectarageChange?: number;
  yieldChange?: number;
}
