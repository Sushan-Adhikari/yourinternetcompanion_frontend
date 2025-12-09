
import { Ad } from '../types';
import { MOCK_ADS } from '../constants';

const SIMULATED_DELAY = 300;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const adService = {
  getAll: async (): Promise<Ad[]> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: GET /api/v1/ads
    return MOCK_ADS;
  }
};
