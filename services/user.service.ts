
import { User, Interest } from '../types';
import { DISCOVERY_USERS, SUGGESTED_USERS } from '../constants';
import { storageService } from './storage';

const SIMULATED_DELAY = 600;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const userService = {
  // For Admin Panel
  getAll: async (): Promise<User[]> => {
      await delay(SIMULATED_DELAY);
      // Spring Boot Endpoint: GET /api/v1/users
      return DISCOVERY_USERS;
  },

  getById: async (id: string): Promise<User | undefined> => {
      await delay(300);
      // Spring Boot Endpoint: GET /api/v1/users/${id}
      return DISCOVERY_USERS.find(u => u.id === id) || SUGGESTED_USERS.find(u => u.id === id) as unknown as User;
  },

  getRecommended: async (): Promise<User[]> => {
      await delay(SIMULATED_DELAY);
      // Spring Boot Endpoint: GET /api/v1/users/recommended
      return DISCOVERY_USERS; 
  },

  getSuggested: async (): Promise<any[]> => {
      await delay(SIMULATED_DELAY);
      // Spring Boot Endpoint: GET /api/v1/users/suggested
      // Returns simple objects for the sidebar widget
      return SUGGESTED_USERS;
  },

  getMyCircles: async (): Promise<string[]> => {
      await delay(SIMULATED_DELAY);
      // Spring Boot Endpoint: GET /api/v1/users/me/circles
      return ['Photography', 'React Devs', 'Hiking NorCal', 'Indie Music'];
  },

  updateProfile: async (userId: string, updates: Partial<User>): Promise<User> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: PATCH /api/v1/users/${userId}
    // Body: updates
    const currentUser = storageService.getUser();
    const updated = { ...currentUser, ...updates };
    storageService.saveUser(updated);
    return updated;
  },

  connect: async (userId: string): Promise<boolean> => {
      await delay(400);
      // Spring Boot Endpoint: POST /api/v1/users/${userId}/connect
      return true;
  },

  requestVerification: async (formData: { idFront?: string | null, idBack?: string | null }): Promise<boolean> => {
      await delay(1000);
      // Spring Boot Endpoint: POST /api/v1/users/verify
      // Body: FormData
      console.log("Submitting verification for:", formData);
      return true;
  },

  manageUser: async (userName: string, action: string): Promise<boolean> => {
      await delay(500);
      // Spring Boot Endpoint: POST /api/v1/admin/users/${userId}/${action}
      return true;
  },

  processVerification: async (userName: string, approve: boolean): Promise<boolean> => {
      await delay(500);
      // Spring Boot Endpoint: POST /api/v1/admin/verifications/${id}
      // Body: { approve }
      return true;
  },

  getStats: async (userId: string): Promise<{ interests: any[], activity: any[] }> => {
      await delay(SIMULATED_DELAY);
      // Spring Boot Endpoint: GET /api/v1/users/${userId}/stats
      return {
          interests: [
            { name: 'Art', value: 400, color: '#6366f1' },
            { name: 'Tech', value: 300, color: '#14b8a6' },
            { name: 'Outdoors', value: 200, color: '#f59e0b' },
            { name: 'Music', value: 100, color: '#ec4899' },
          ],
          activity: [
            { name: 'Mon', hours: 2.5 },
            { name: 'Tue', hours: 1.2 },
            { name: 'Wed', hours: 3.8 },
            { name: 'Thu', hours: 1.5 },
            { name: 'Fri', hours: 4.2 },
            { name: 'Sat', hours: 5.5 },
            { name: 'Sun', hours: 3.0 },
          ]
      };
  },

  getMedia: async (userId: string): Promise<string[]> => {
      await delay(SIMULATED_DELAY);
      // Spring Boot Endpoint: GET /api/v1/users/${userId}/media
      return [
        'https://picsum.photos/id/101/400/400',
        'https://picsum.photos/id/102/400/400',
        'https://picsum.photos/id/103/400/400',
        'https://picsum.photos/id/104/400/400',
        'https://picsum.photos/id/106/400/400',
        'https://picsum.photos/id/108/400/400',
      ];
  },

  getBlocked: async (): Promise<any[]> => {
      await delay(SIMULATED_DELAY);
      // Spring Boot Endpoint: GET /api/v1/users/blocked
      return [
          { id: 'b1', name: 'Spam Account 1', avatar: 'https://picsum.photos/seed/blocked1/50' },
          { id: 'b2', name: 'Spam Account 2', avatar: 'https://picsum.photos/seed/blocked2/50' }
      ];
  },

  unblock: async (userId: string): Promise<void> => {
      await delay(300);
      // Spring Boot Endpoint: DELETE /api/v1/users/blocked/${userId}
  }
};
