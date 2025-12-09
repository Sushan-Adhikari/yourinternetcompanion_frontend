
import { Notification } from '../types';
import { MOCK_NOTIFICATIONS } from '../constants';

const SIMULATED_DELAY = 600;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const notificationService = {
    getAll: async (): Promise<Notification[]> => {
        await delay(SIMULATED_DELAY);
        // Spring Boot Endpoint: GET /api/v1/notifications
        return MOCK_NOTIFICATIONS;
    },
    
    markAllRead: async () => {
        // Spring Boot Endpoint: PUT /api/v1/notifications/read-all
    }
};
