
import { User } from '../types';
import { CURRENT_USER } from '../constants';
import { storageService } from './storage';

const SIMULATED_DELAY = 600;
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: POST /api/v1/auth/login
    // Body: { email, password }
    // Response: User object + JWT Token (handled by HttpOnly cookie or response header)
    const user = storageService.getUser();
    return user || CURRENT_USER;
  },
  
  register: async (data: Partial<User>): Promise<User> => {
    await delay(SIMULATED_DELAY);
    // Spring Boot Endpoint: POST /api/v1/auth/register
    // Body: { ...data }
    const newUser = { ...CURRENT_USER, ...data, id: Date.now().toString(), joinedDate: 'Just now' };
    storageService.saveUser(newUser);
    return newUser;
  },
  
  logout: async () => {
    await delay(300);
    // Spring Boot Endpoint: POST /api/v1/auth/logout
    storageService.clearUser();
  },

  me: async (): Promise<User> => {
      await delay(400); // Quick check
      // Spring Boot Endpoint: GET /api/v1/auth/me
      // Validates the HTTP-Only cookie or Bearer token
      // If valid, returns User. If 401, throws error.
      
      const user = storageService.getUser();
      if (!user) throw new Error("No session");
      return user; 
  },

  verifyOtp: async (code: string): Promise<boolean> => {
    await delay(1000);
    // Spring Boot Endpoint: POST /api/v1/auth/verify-otp
    return code === '1234'; 
  },

  changePassword: async (current: string, newPass: string): Promise<void> => {
      await delay(800);
      // Spring Boot Endpoint: POST /api/v1/auth/change-password
      // Body: { current, newPass }
  },

  deleteAccount: async (): Promise<void> => {
      await delay(1500);
      // Spring Boot Endpoint: DELETE /api/v1/auth/account
      storageService.clearUser();
  }
};
