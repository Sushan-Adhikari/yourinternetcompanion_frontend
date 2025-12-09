
import { ChatSession, Message } from '../types';
import { MOCK_CHATS } from '../constants';

const SIMULATED_DELAY = 600;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const messageService = {
  getChats: async (): Promise<ChatSession[]> => {
      await delay(SIMULATED_DELAY);
      // Spring Boot Endpoint: GET /api/v1/chats
      return MOCK_CHATS;
  },

  sendMessage: async (chatId: string, text: string): Promise<Message> => {
      await delay(300); 
      // Spring Boot Endpoint: POST /api/v1/chats/${chatId}/messages
      // Body: { text }
      return {
          id: Date.now().toString(),
          senderId: 'me',
          text,
          timestamp: new Date()
      };
  },

  getAttachments: async (chatId: string): Promise<{ media: string[], files: any[] }> => {
      await delay(500);
      // Spring Boot Endpoint: GET /api/v1/chats/${chatId}/attachments
      return {
          media: [1,2,3,4,5,6].map(i => `https://picsum.photos/seed/${i}/200/200`),
          files: [
              { name: 'Project_Brief.pdf', size: '2.4 MB', type: 'pdf' },
              { name: 'Design_Mockup.png', size: '4.1 MB', type: 'image' }
          ]
      };
  }
};
