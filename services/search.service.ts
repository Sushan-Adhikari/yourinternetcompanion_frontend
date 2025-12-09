
import { User, Event } from '../types';
import { DISCOVERY_USERS, MOCK_EVENTS } from '../constants';

const SIMULATED_DELAY = 400;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export interface SearchResults {
  users: User[];
  events: Event[];
  circles: string[];
}

export const searchService = {
  query: async (query: string): Promise<SearchResults> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: GET /api/v1/search?q=${query}
    
    if (!query) return { users: [], events: [], circles: [] };

    const lowerQuery = query.toLowerCase();

    // Mock filtering logic - replace with backend response
    const users = DISCOVERY_USERS.filter(u => u.name.toLowerCase().includes(lowerQuery));
    const events = MOCK_EVENTS.filter(e => e.title.toLowerCase().includes(lowerQuery));
    const circles = ['Photography', 'React Developers', 'Hiking', 'Music', 'Art', 'Tech', 'Food']
        .filter(c => c.toLowerCase().includes(lowerQuery));

    return { users, events, circles };
  }
};
