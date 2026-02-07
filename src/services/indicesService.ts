import { eoProcessorApi, handleApiError } from './api';
import { VegetationIndices } from '@/types';

// Backend response format (snake_case from Python API)
interface BackendIndexResult {
  id: string;
  parcel_id: string;
  analysis_date: string;
  ndvi_mean: number | null;
  ndvi_min: number | null;
  ndvi_max: number | null;
  ndvi_median: number | null;
  evi_mean: number | null;
  savi_mean: number | null;
  msavi_mean: number | null;
  gndvi_mean: number | null;
  ndmi_mean: number | null;
  ndwi_mean: number | null;
  bsi_mean: number | null;
  cgi_mean: number | null;
  ndre_mean: number | null;
  lai_value: number | null;
  lst_value: number | null;
  precipitation_mm: number | null;
  wind_speed: number | null;
  humidity_percent: number | null;
  image_count: number | null;
  cloud_cover_percent: number | null;
  data_source: string | null;
  satellite: string | null;
  created_at: string;
}

function transformIndices(data: BackendIndexResult): VegetationIndices {
  return {
    id: data.id,
    parcelId: data.parcel_id,
    analysisDate: data.analysis_date,
    ndviMean: data.ndvi_mean,
    ndviMin: data.ndvi_min,
    ndviMax: data.ndvi_max,
    ndviMedian: data.ndvi_median,
    eviMean: data.evi_mean,
    saviMean: data.savi_mean,
    msaviMean: data.msavi_mean,
    gndviMean: data.gndvi_mean,
    ndmiMean: data.ndmi_mean,
    ndwiMean: data.ndwi_mean,
    bsiMean: data.bsi_mean,
    cgiMean: data.cgi_mean,
    ndreMean: data.ndre_mean,
    laiValue: data.lai_value,
    lstValue: data.lst_value,
    precipitationMm: data.precipitation_mm,
    windSpeed: data.wind_speed,
    humidityPercent: data.humidity_percent,
    imageCount: data.image_count,
    cloudCoverPercent: data.cloud_cover_percent,
    dataSource: data.data_source,
    satellite: data.satellite,
    createdAt: data.created_at,
  };
}

/** Derive a 0-100 health score from NDVI mean value */
function deriveHealthScore(ndviMean: number | null): number {
  if (ndviMean == null) return 0;
  // NDVI ranges from -1 to 1; healthy sugarcane is typically 0.4-0.8
  // Map to 0-100 scale: <0.2 = poor, 0.2-0.4 = fair, 0.4-0.6 = good, >0.6 = excellent
  const clamped = Math.max(0, Math.min(1, ndviMean));
  return Math.round(clamped * 100);
}

export const indicesService = {
  async getLatest(parcelId: string): Promise<VegetationIndices | null> {
    try {
      const response = await eoProcessorApi.get<BackendIndexResult>(
        `/api/v1/indices/${parcelId}/latest`
      );
      return transformIndices(response.data);
    } catch (error) {
      // 404 means no data yet — not an error
      if ((error as any)?.response?.status === 404) return null;
      throw new Error(handleApiError(error));
    }
  },

  async getByParcelId(parcelId: string, page = 0, size = 50): Promise<{
    results: VegetationIndices[];
    total: number;
  }> {
    try {
      const response = await eoProcessorApi.get<{
        results: BackendIndexResult[];
        total: number;
      }>(`/api/v1/indices/${parcelId}?page=${page}&size=${size}`);
      return {
        results: response.data.results.map(transformIndices),
        total: response.data.total,
      };
    } catch (error) {
      throw new Error(handleApiError(error));
    }
  },

  /** Compute a 0-100 health score from vegetation indices */
  deriveHealthScore,
};
