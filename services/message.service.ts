import type { Chat, Message } from '../types';
import { request } from './client';

export const messageService = {
  getChats: () => request<Chat[]>('GET', '/chats'),
  sendMessage: (to: string, text: string) => request<Message>('POST', `/chats/${to}/messages`, { text }),
  markSeen: (from: string) => request('POST', `/chats/${from}/seen`),
  typing: (to: string) => request('POST', `/chats/${to}/typing`).catch(() => {}),
  clear: (other: string) => request('DELETE', `/chats/${other}`),
};
