
import { Job } from '../types';
import { MOCK_JOBS } from '../constants';

const SIMULATED_DELAY = 400;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const jobService = {
  getAll: async (): Promise<Job[]> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: GET /api/v1/jobs
    return MOCK_JOBS;
  }
};
