
import { User } from '../types';
import { DISCOVERY_USERS } from '../constants';

const SIMULATED_DELAY = 600;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const circleService = {
  getMembers: async (circleName: string): Promise<User[]> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: GET /api/v1/circles/${circleName}/members
    // Mocking returning all users for demo
    return DISCOVERY_USERS;
  },

  join: async (circleName: string): Promise<boolean> => {
      await delay(300);
      // Spring Boot Endpoint: POST /api/v1/circles/${circleName}/join
      return true;
  }
};
