
import { Event } from '../types';
import { MOCK_EVENTS } from '../constants';

const SIMULATED_DELAY = 600;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const eventService = {
    getAll: async (): Promise<Event[]> => {
        await delay(SIMULATED_DELAY);
        // Spring Boot Endpoint: GET /api/v1/events
        return MOCK_EVENTS;
    },

    join: async (eventId: string): Promise<boolean> => {
        await delay(300);
        // Spring Boot Endpoint: POST /api/v1/events/${eventId}/join
        return true;
    },

    create: async (eventData: Partial<Event>): Promise<Event> => {
        await delay(SIMULATED_DELAY);
        // Spring Boot Endpoint: POST /api/v1/events
        return {
            ...eventData,
            id: Date.now().toString(),
            attendees: 1
        } as Event;
    }
};
