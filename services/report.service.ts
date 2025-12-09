
import { Report } from '../types';
import { MOCK_REPORTS } from '../constants';

const SIMULATED_DELAY = 600;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const reportService = {
  getAll: async (): Promise<Report[]> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: GET /api/v1/admin/reports
    return MOCK_REPORTS;
  },

  resolve: async (reportId: string): Promise<boolean> => {
    await delay(300);
    // Spring Boot Endpoint: PUT /api/v1/admin/reports/${reportId}/resolve
    return true;
  }
};
